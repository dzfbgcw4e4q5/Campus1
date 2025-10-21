
import React, { useState, useEffect, useCallback } from "react";
import { 
  MdPayment, MdReceipt, MdDownload, MdPrint, MdHistory, 
  MdAccountBalance, MdCreditCard, MdAttachMoney, MdCalendarToday, 
  MdPerson, MdSchool, MdClose, MdLocalOffer, MdAccountCircle, 
  MdSchool as MdProgram, MdPayment as MdPaymentIcon, MdQrCode, 
  MdPerson as MdProfile, MdEdit, MdSave, MdCancel
} from "react-icons/md";
import { BASE_URL } from "../../config";

const Payment = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [upcomingPayments, setUpcomingPayments] = useState([]);
  const [studentInfo, setStudentInfo] = useState({});
  const [profileData, setProfileData] = useState({});
  const [loading, setLoading] = useState(true);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editProfileData, setEditProfileData] = useState({});
  const [updateLoading, setUpdateLoading] = useState(false);
  
  // Profile picture state
  const [profilePicture, setProfilePicture] = useState(null);

  // Track viewport width for responsive layout
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);
  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Fetch profile picture
  const fetchProfilePicture = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch(`${BASE_URL}/api/dashboard/student/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch profile picture');
      }

      const data = await response.json();
      setProfilePicture(data.photo);
    } catch (err) {
      console.error('Error fetching profile picture:', err);
    }
  }, []);

  useEffect(() => {
    const initializeData = async () => {
      const tokenValid = await verifyToken();
      if (tokenValid) {
        fetchPaymentData();
        fetchProfileData();
        fetchProfilePicture(); // Fetch profile picture
      }
    };
    
    initializeData();
  }, [fetchProfilePicture]);

  const verifyToken = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No token found. Please login again.");
        return false;
      }
      
      console.log("Verifying token...");
      
      const response = await fetch(`${BASE_URL}/api/verify-token`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      
      if (response.ok) {
        console.log("Token is valid for user:", data.user.email);
        return true;
      } else {
        console.error("Token verification failed:", data.error);
        setError(`Token verification failed: ${data.error}`);
        return false;
      }
    } catch (err) {
      console.error("Error verifying token:", err);
      setError(`Error verifying token: ${err.message}`);
      return false;
    }
  };

  const fetchPaymentData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Authentication required. Please login again.");
        setLoading(false);
        return;
      }
      
      console.log("Fetching payment data...");
      
      const response = await fetch(`${BASE_URL}/api/payment-history`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log("Payment response status:", response.status);
      
      if (!response.ok) {
        if (response.status === 401) {
          setError("Session expired. Please login again.");
        } else {
          const errorData = await response.json();
          setError(errorData.error || "Failed to fetch payment data");
        }
        return;
      }
      
      const data = await response.json();
      setPaymentHistory(data.payments || []);
      setUpcomingPayments(data.upcomingPayments || []);
      setStudentInfo(data.studentInfo || {});
    } catch (err) {
      console.error("Error fetching payment data:", err);
      setError("Failed to load payment data. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchProfileData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Authentication required. Please login again.");
        return;
      }
      
      console.log("Fetching profile data...");
      
      const response = await fetch(`${BASE_URL}/api/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log("Profile response status:", response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error("Profile fetch error:", errorData);
        throw new Error(errorData.error || "Failed to fetch profile data");
      }
      
      const data = await response.json();
      console.log("Profile data received:", data);
      setProfileData(data);
    } catch (err) {
      console.error("Error fetching profile data:", err);
      setError(`Failed to load profile data: ${err.message}`);
    }
  };

  const handleEditClick = () => {
    // Initialize edit data with current profile data
    setEditProfileData({
      phone: profileData.phone || '',
      address: profileData.address || '',
      city_id: profileData.city_id || '',
      state_id: profileData.state_id || '',
      country_id: profileData.country_id || '',
      pincode: profileData.pincode || '',
      dob: profileData.dob || '',
      gender: profileData.gender || '',
      nationality: profileData.nationality || '',
    });
    setIsEditing(true);
  };

  const handleSaveClick = async () => {
    try {
      setUpdateLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Authentication required. Please login again.");
        return;
      }

      const userId = profileData.id;
      console.log("Updating profile for user ID:", userId);

      const response = await fetch(`${BASE_URL}/api/enroll/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editProfileData),
      });

      console.log("Update profile response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Profile update error:", errorData);
        throw new Error(errorData.msg || errorData.error || "Failed to update profile");
      }

      // Update the profile data with the new values
      setProfileData(prev => ({ ...prev, ...editProfileData }));
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(`Failed to update profile: ${err.message}`);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleCancelClick = () => {
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setEditProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generateReceipt = async (payment) => {
    try {
      setReceiptLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Authentication required. Please login again.");
        return;
      }
      
      const receiptId = payment.id || payment.order_id;
      console.log("Generating receipt for ID:", receiptId);
      
      const response = await fetch(`${BASE_URL}/api/receipt/${receiptId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log("Receipt response status:", response.status);
      
      if (!response.ok) {
        let errorDetails = "Failed to generate receipt";
        try {
          const errorData = await response.json();
          errorDetails = errorData.error || errorDetails;
          if (errorData.details) {
            errorDetails += `: ${errorData.details}`;
          }
        } catch (e) {
          console.error("Error parsing error response:", e);
        }
        throw new Error(errorDetails);
      }
      
      const contentType = response.headers.get('content-type');
      console.log("Response content type:", contentType);
      
      if (contentType && contentType.includes('application/pdf')) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `receipt-${payment.receipt_number || receiptId}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        const html = await response.text();
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `receipt-${payment.receipt_number || receiptId}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("Error generating receipt:", err);
      setError(err.message || "Failed to generate receipt. Please try again.");
    } finally {
      setReceiptLoading(false);
    }
  };

  const viewReceipt = (payment) => {
    const enhancedReceipt = {
      ...payment,
      fname: profileData.fname || payment.fname || '',
      lname: profileData.lname || payment.lname || '',
      email: profileData.email || payment.email || '',
      phone: profileData.phone || payment.phone || '',
      address: profileData.address || payment.address || '',
      city_id: profileData.city_id || payment.city_id || '',
      state_id: profileData.state_id || payment.state_id || '',
      country_id: profileData.country_id || payment.country_id || '',
      pincode: profileData.pincode || profileData.pincode || '',
      course_name: payment.course_name || payment.program_title || '',
      university_name: payment.university_name || payment.university || '',
      duration_value: payment.duration_value || profileData.duration_value || 'N/A',
      duration_unit: payment.duration_unit || profileData.duration_unit || '',
      currency: studentInfo.program_currency,
      amount: payment.amount || payment.course_fees || 0,
      status: payment.status || 'paid',
      payment_method: payment.payment_method || 'Online Payment',
      receipt_number: payment.receipt_number || `REC-${Date.now()}`,
      created_at: payment.created_at || new Date().toISOString()
    };
    
    setCurrentReceipt(enhancedReceipt);
    setShowReceipt(true);
  };

  const makePayment = (payment) => {
    alert(`Redirecting to payment gateway for ${payment.course_name} - Amount: $${payment.course_fees}`);
  };

  const calculateTotalBalance = () => {
    return upcomingPayments.reduce((total, payment) => {
      return total + parseFloat(payment.course_fees || 0);
    }, 0);
  };

  const printReceipt = () => {
    window.print();
  };

  const getHeaderInfo = () => {
    switch(activeTab) {
      case "profile":
        return {
          title: "Student Profile",
          subtitle: "View and manage your personal information",
          icon: <MdAccountCircle style={styles.paymentIcon} />
        };
      case "history":
        return {
          title: "Payment History",
          subtitle: "View your past payment transactions",
          icon: <MdHistory style={styles.paymentIcon} />
        };
      case "upcoming":
        return {
          title: "Upcoming Payments",
          subtitle: "Manage your upcoming payment schedules",
          icon: <MdCalendarToday style={styles.paymentIcon} />
        };
      default:
        return {
          title: "Student Payment Portal",
          subtitle: "Manage your profile, payments, and receipts",
          icon: <MdPayment style={styles.paymentIcon} />
        };
    }
  };

  const headerInfo = getHeaderInfo();

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingSpinner}></div>
        <p>Loading payment data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <h3 style={styles.errorTitle}>Error</h3>
        <p style={styles.errorMessage}>{error}</p>
        <button style={styles.retryButton} onClick={() => {
          fetchPaymentData();
          fetchProfileData();
          fetchProfilePicture();
        }}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <div style={styles.paymentContainer}>
        <div style={styles.paymentHeader}>
          <div style={styles.paymentTitle}>
            {headerInfo.icon}
            <h2 style={styles.paymentHeading}>{headerInfo.title}</h2>
          </div>
          <p style={styles.paymentSubtitle}>{headerInfo.subtitle}</p>
        </div>
        
        <div style={styles.tabContainer}>
          <div style={styles.tabScrollWrapper}>
            <button 
              style={activeTab === "profile" ? styles.activeTab : styles.tabButton}
              onClick={() => setActiveTab("profile")}
            >
              <MdProfile style={styles.tabIcon} /> Profile
            </button>
            <button 
              style={activeTab === "history" ? styles.activeTab : styles.tabButton}
              onClick={() => setActiveTab("history")}
            >
              <MdHistory style={styles.tabIcon} /> History
            </button>
            <button 
              style={activeTab === "upcoming" ? styles.activeTab : styles.tabButton}
              onClick={() => setActiveTab("upcoming")}
            >
              <MdCalendarToday style={styles.tabIcon} /> Upcoming
            </button>
          </div>
        </div>
        
        <div style={styles.tabContent}>
          {activeTab === "profile" && (
            <div style={styles.profileContainer}>
              <div style={styles.profileHeader}>
                <h3 style={styles.sectionTitle}>Student Profile</h3>
                {!isEditing ? (
                  <button style={styles.editButton} onClick={handleEditClick}>
                    <MdEdit style={styles.buttonIcon} /> Edit
                  </button>
                ) : (
                  <div style={styles.editActions}>
                    <button 
                      style={styles.saveButton} 
                      onClick={handleSaveClick}
                      disabled={updateLoading}
                    >
                      {updateLoading ? (
                        <>
                          <div style={styles.smallSpinner}></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <MdSave style={styles.buttonIcon} /> Save
                        </>
                      )}
                    </button>
                    <button style={styles.cancelButton} onClick={handleCancelClick}>
                      <MdCancel style={styles.buttonIcon} /> Cancel
                    </button>
                  </div>
                )}
              </div>
              
              <div style={styles.profileCard}>
                <div style={styles.profileInfo}>
                  {/* Profile Picture Section - Display Only */}
                  <div style={styles.profileAvatar}>
                    {profilePicture ? (
                      <img 
                        src={profilePicture} 
                        alt="Profile" 
                        style={styles.profilePicture} 
                      />
                    ) : (
                      <MdAccountCircle style={styles.avatarIcon} />
                    )}
                  </div>
                  
                  <div style={styles.profileDetails}>
                    <h2 style={styles.profileName}>{profileData.fname} {profileData.lname}</h2>
                    <p style={styles.profileMeta}>Roll No: {profileData.roll_no || 'N/A'}</p>
                  </div>
                </div>
                
                <div style={styles.profileSections}>
                  <div style={styles.profileSection}>
                    <h4 style={styles.profileSectionTitle}>Personal Information</h4>
                    {isEditing ? (
                      <div style={styles.editForm}>
                        <div style={styles.formGroup}>
                          <label style={styles.formLabel}>Phone:</label>
                          <input
                            type="text"
                            style={styles.formInput}
                            value={editProfileData.phone}
                            onChange={(e) => handleInputChange('phone', e.target.value)}
                          />
                        </div>
                        <div style={styles.formGroup}>
                          <label style={styles.formLabel}>Address:</label>
                          <textarea
                            style={styles.formTextarea}
                            value={editProfileData.address}
                            onChange={(e) => handleInputChange('address', e.target.value)}
                            rows={2}
                          />
                        </div>
                        <div style={styles.formGroup}>
                          <label style={styles.formLabel}>City:</label>
                          <input
                            type="text"
                            style={styles.formInput}
                            value={editProfileData.city_id}
                            onChange={(e) => handleInputChange('city_id', e.target.value)}
                          />
                        </div>
                        <div style={styles.formGroup}>
                          <label style={styles.formLabel}>State:</label>
                          <input
                            type="text"
                            style={styles.formInput}
                            value={editProfileData.state_id}
                            onChange={(e) => handleInputChange('state_id', e.target.value)}
                          />
                        </div>
                        <div style={styles.formGroup}>
                          <label style={styles.formLabel}>Country:</label>
                          <input
                            type="text"
                            style={styles.formInput}
                            value={editProfileData.country_id}
                            onChange={(e) => handleInputChange('country_id', e.target.value)}
                          />
                        </div>
                        <div style={styles.formGroup}>
                          <label style={styles.formLabel}>Pincode:</label>
                          <input
                            type="text"
                            style={styles.formInput}
                            value={editProfileData.pincode}
                            onChange={(e) => handleInputChange('pincode', e.target.value)}
                          />
                        </div>
                        <div style={styles.formGroup}>
                          <label style={styles.formLabel}>Date of Birth:</label>
                          <input
                            type="date"
                            style={styles.formInput}
                            value={editProfileData.dob}
                            onChange={(e) => handleInputChange('dob', e.target.value)}
                          />
                        </div>
                        <div style={styles.formGroup}>
                          <label style={styles.formLabel}>Gender:</label>
                          <select
                            style={styles.formSelect}
                            value={editProfileData.gender}
                            onChange={(e) => handleInputChange('gender', e.target.value)}
                          >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div style={styles.formGroup}>
                          <label style={styles.formLabel}>Nationality:</label>
                          <input
                            type="text"
                            style={styles.formInput}
                            value={editProfileData.nationality}
                            onChange={(e) => handleInputChange('nationality', e.target.value)}
                          />
                        </div>
                      </div>
                    ) : (
                      <div style={styles.profileInfoGrid}>
                        <div style={styles.profileInfoItem}>
                          <span style={styles.profileInfoLabel}>Email:</span>
                          <span style={styles.profileInfoValue}>{profileData.email}</span>
                        </div>
                        <div style={styles.profileInfoItem}>
                          <span style={styles.profileInfoLabel}>Phone:</span>
                          <span style={styles.profileInfoValue}>{profileData.phone || 'N/A'}</span>
                        </div>
                        <div style={styles.profileInfoItem}>
                          <span style={styles.profileInfoLabel}>Address:</span>
                          <span style={styles.profileInfoValue}>
                            {profileData.address || 'N/A'}, {profileData.city_id || 'N/A'}, 
                            {profileData.state_id || 'N/A'}, {profileData.country_id || 'N/A'} - {profileData.pincode || 'N/A'}
                          </span>
                        </div>
                        <div style={styles.profileInfoItem}>
                          <span style={styles.profileInfoLabel}>Date of Birth:</span>
                          <span style={styles.profileInfoValue}>{profileData.dob || 'N/A'}</span>
                        </div>
                        <div style={styles.profileInfoItem}>
                          <span style={styles.profileInfoLabel}>Gender:</span>
                          <span style={styles.profileInfoValue}>{profileData.gender || 'N/A'}</span>
                        </div>
                        <div style={styles.profileInfoItem}>
                          <span style={styles.profileInfoLabel}>Nationality:</span>
                          <span style={styles.profileInfoValue}>{profileData.nationality || 'N/A'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div style={styles.profileSection}>
                    <h4 style={styles.profileSectionTitle}>Academic Information</h4>
                    <div style={styles.profileInfoGrid}>
                      <div style={styles.profileInfoItem}>
                        <span style={styles.profileInfoLabel}>Program:</span>
                        <span style={styles.profileInfoValue}>{profileData.program_name || 'N/A'}</span>
                      </div>
                      <div style={styles.profileInfoItem}>
                        <span style={styles.profileInfoLabel}>University:</span>
                        <span style={styles.profileInfoValue}>{profileData.university_name || 'N/A'}</span>
                      </div>
                      <div style={styles.profileInfoItem}>
                        <span style={styles.profileInfoLabel}>Duration:</span>
                        <span style={styles.profileInfoValue}>
                          {profileData.duration_value || 'N/A'} {profileData.duration_unit || ''}
                        </span>
                      </div>
                      <div style={styles.profileInfoItem}>
                        <span style={styles.profileInfoLabel}>SSC Year:</span>
                        <span style={styles.profileInfoValue}>{profileData.ssc_year || 'N/A'}</span>
                      </div>
                      <div style={styles.profileInfoItem}>
                        <span style={styles.profileInfoLabel}>SSC Percentage:</span>
                        <span style={styles.profileInfoValue}>{profileData.ssc_percentage || 'N/A'}%</span>
                      </div>
                      <div style={styles.profileInfoItem}>
                        <span style={styles.profileInfoLabel}>SSC Institution:</span>
                        <span style={styles.profileInfoValue}>{profileData.ssc_institution || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div style={styles.profileSection}>
                    <h4 style={styles.profileSectionTitle}>Account Summary</h4>
                    <div style={styles.balanceCard}>
                      <div style={styles.balanceHeader}>
                        <h3 style={styles.balanceTitle}>Account Balance</h3>
                        <div style={styles.balanceAmount}>
                          <MdAttachMoney style={styles.balanceIcon} />
                          <span style={styles.balanceValue}>
                            {calculateTotalBalance().toLocaleString('en-US', {
                              style: 'currency',
                              currency: 'USD'
                            })}
                          </span>
                        </div>
                      </div>
                      <p style={styles.balanceDue}>
                        Next payment due: <strong style={styles.dueDate}>
                          {upcomingPayments.length > 0 
                            ? upcomingPayments[0].due_date || 'TBD' 
                            : 'No upcoming payments'}
                        </strong>
                      </p>
                      <div style={styles.profileActions}>
                        <button 
                          style={styles.payNowButton}
                          onClick={() => setActiveTab("upcoming")}
                        >
                          Make a Payment
                        </button>
                        <button 
                          style={styles.viewHistoryButton}
                          onClick={() => setActiveTab("history")}
                        >
                          <MdHistory style={styles.buttonIcon} /> View Payment History
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === "history" && (
            <div style={styles.historyContainer}>
              <h3 style={styles.sectionTitle}>Payment History</h3>
              <div style={styles.paymentsTable}>
                <div style={styles.tableHeader}>
                  <div style={styles.tableCell}>Date</div>
                  <div style={styles.tableCell}>Description</div>
                  <div style={styles.tableCell}>Amount</div>
                  <div style={styles.tableCell}>Status</div>
                  <div style={styles.tableCell}>Actions</div>
                </div>
                {paymentHistory.map(payment => (
                  <div key={payment.id} style={styles.tableRow}>
                    <div style={styles.tableCell}>
                      {new Date(payment.created_at).toLocaleDateString()}
                    </div>
                    <div style={styles.tableCell}>
                      {payment.program_title}
                    </div>
                    <div style={styles.tableCell}>
                      {payment.currency} {payment.amount}
                    </div>
                    <div style={styles.tableCell}>
                      <span style={
                        payment.status === 'paid' ? styles.statusCompleted : 
                        payment.status === 'failed' ? styles.statusFailed : 
                        styles.statusPending
                      }>
                        {payment.status}
                      </span>
                    </div>
                    <div style={styles.tableCell}>
                      {payment.status === 'paid' ? (
                        <div style={styles.actionButtons}>
                          <button 
                            style={styles.receiptButton}
                            onClick={() => viewReceipt(payment)}
                            disabled={receiptLoading}
                          >
                            <MdReceipt style={styles.buttonIcon} /> <span style={styles.buttonText}>View</span>
                          </button>
                          <button 
                            style={styles.downloadButton}
                            onClick={() => generateReceipt(payment)}
                            disabled={receiptLoading}
                          >
                            <MdDownload style={styles.buttonIcon} /> <span style={styles.buttonText}>Download</span>
                          </button>
                        </div>
                      ) : (
                        <span style={styles.noAction}>-</span>
                      )}
                    </div>
                  </div>
                ))}
                {paymentHistory.length === 0 && (
                  <div style={styles.noDataMessage}>
                    No payment history available
                  </div>
                )}
              </div>
            </div>
          )}
          
          {activeTab === "upcoming" && (
            <div style={styles.upcomingContainer}>
              <h3 style={styles.sectionTitle}>Upcoming Payments</h3>
              <div style={styles.paymentsTable}>
                <div style={styles.tableHeader}>
                  <div style={styles.tableCell}>Due Date</div>
                  <div style={styles.tableCell}>Description</div>
                  <div style={styles.tableCell}>Amount</div>
                  <div style={styles.tableCell}>Status</div>
                  <div style={styles.tableCell}>Actions</div>
                </div>
                {upcomingPayments.map(payment => (
                  <div key={payment.id} style={styles.tableRow}>
                    <div style={styles.tableCell}>
                      {payment.due_date || 'TBD'}
                    </div>
                    <div style={styles.tableCell}>
                      {payment.course_name}
                    </div>
                    <div style={styles.tableCell}>
                      {payment.course_fees}
                    </div>
                    <div style={styles.tableCell}>
                      <span style={styles.statusScheduled}>
                        Scheduled
                      </span>
                    </div>
                    <div style={styles.tableCell}>
                      <button 
                        style={styles.payButton}
                        onClick={() => makePayment(payment)}
                      >
                        Pay Now
                      </button>
                    </div>
                  </div>
                ))}
                {upcomingPayments.length === 0 && (
                  <div style={styles.noDataMessage}>
                    No upcoming payments
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {showReceipt && currentReceipt && (
        <div style={styles.receiptModal}>
          <div style={styles.receiptModalContent}>
            <div style={styles.receiptModalHeader}>
              <h2 style={styles.receiptModalTitle}>Payment Receipt</h2>
              <button 
                style={styles.closeButton}
                onClick={() => setShowReceipt(false)}
              >
                <MdClose />
              </button>
            </div>
            
            <div style={styles.receiptContainer}>
              <div style={styles.receiptHeader}>
                <div style={styles.receiptLogo}>
                  <MdPayment style={styles.receiptLogoIcon} />
                  <span style={styles.receiptLogoText}>Campus1</span>
                </div>
                <div style={styles.receiptTitle}>
                  <h1 style={styles.receiptTitleH1}>PAYMENT RECEIPT</h1>
                  <p style={styles.receiptTitleP}>Thank you for your payment</p>
                </div>
              </div>
              
              <div style={styles.receiptDetails}>
                <div style={styles.receiptDetailItem}>
                  <span style={styles.receiptDetailLabel}>Receipt #:</span>
                  <span style={styles.receiptDetailValue}>{currentReceipt.receipt_number || 'N/A'}</span>
                </div>
                <div style={styles.receiptDetailItem}>
                  <span style={styles.receiptDetailLabel}>Date:</span>
                  <span style={styles.receiptDetailValue}>
                    {currentReceipt.created_at ? new Date(currentReceipt.created_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div style={styles.receiptDetailItem}>
                  <span style={styles.receiptDetailLabel}>Time:</span>
                  <span style={styles.receiptDetailValue}>
                    {currentReceipt.created_at ? new Date(currentReceipt.created_at).toLocaleTimeString() : 'N/A'}
                  </span>
                </div>
                <div style={styles.receiptDetailItem}>
                  <span style={styles.receiptDetailLabel}>Payment ID:</span>
                  <span style={styles.receiptDetailValue}>{currentReceipt.razorpay_payment_id || 'N/A'}</span>
                </div>
              </div>
              
              <div style={styles.receiptSection}>
                <div style={styles.receiptSectionHeader}>
                  <MdAccountCircle style={styles.receiptSectionIcon} />
                  <h2 style={styles.receiptSectionTitle}>Student Information</h2>
                </div>
                <div style={styles.receiptInfoGrid}>
                  <div style={styles.receiptInfoItem}>
                    <span style={styles.receiptInfoLabel}>Full Name:</span>
                    <span style={styles.receiptInfoValue}>{currentReceipt.fname} {currentReceipt.lname}</span>
                  </div>
                  <div style={styles.receiptInfoItem}>
                    <span style={styles.receiptInfoLabel}>Email:</span>
                    <span style={styles.receiptInfoValue}>{currentReceipt.email}</span>
                  </div>
                  <div style={styles.receiptInfoItem}>
                    <span style={styles.receiptInfoLabel}>Phone:</span>
                    <span style={styles.receiptInfoValue}>{currentReceipt.phone || 'N/A'}</span>
                  </div>
                  <div style={styles.receiptInfoItem}>
                    <span style={styles.receiptInfoLabel}>Address:</span>
                    <span style={styles.receiptInfoValue}>
                      {currentReceipt.address || 'N/A'}, {currentReceipt.city_id || 'N/A'}, 
                      {currentReceipt.state_id || 'N/A'}, {currentReceipt.country_id || 'N/A'} - {currentReceipt.pincode || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div style={styles.receiptSection}>
                <div style={styles.receiptSectionHeader}>
                  <MdProgram style={styles.receiptSectionIcon} />
                  <h2 style={styles.receiptSectionTitle}>Program Details</h2>
                </div>
                <div style={styles.receiptInfoGrid}>
                  <div style={styles.receiptInfoItem}>
                    <span style={styles.receiptInfoLabel}>Program:</span>
                    <span style={styles.receiptInfoValue}>{currentReceipt.course_name}</span>
                  </div>
                  <div style={styles.receiptInfoItem}>
                    <span style={styles.receiptInfoLabel}>University:</span>
                    <span style={styles.receiptInfoValue}>{currentReceipt.university_name}</span>
                  </div>
                  <div style={styles.receiptInfoItem}>
                    <span style={styles.receiptInfoLabel}>Duration:</span>
                    <span style={styles.receiptInfoValue}>{currentReceipt.duration_value} {currentReceipt.duration_unit}</span>
                  </div>
                  <div style={styles.receiptInfoItem}>
                    <span style={styles.receiptInfoLabel}>Program Fee:</span>
                    <span style={styles.receiptInfoValue}>{currentReceipt.currency} {currentReceipt.amount}</span>
                  </div>
                </div>
              </div>
              
              <div style={styles.receiptPaymentSection}>
                <div style={styles.receiptSectionHeader}>
                  <MdPaymentIcon style={styles.receiptSectionIcon} />
                  <h2 style={styles.receiptSectionTitle}>Payment Details</h2>
                </div>
                <div style={styles.receiptAmount}>
                  {currentReceipt.currency} {currentReceipt.amount}
                </div>
                <div style={styles.receiptStatusContainer}>
                  <span style={{
                    ...styles.receiptStatus,
                    backgroundColor: 
                      currentReceipt.status === 'paid' ? '#e6f4ea' : 
                      currentReceipt.status === 'failed' ? '#fce8e6' : '#fef7e0',
                    color: 
                      currentReceipt.status === 'paid' ? '#0f9d58' : 
                      currentReceipt.status === 'failed' ? '#ea4335' : '#f9ab00',
                  }}>
                    {currentReceipt.status.toUpperCase()}
                  </span>
                </div>
                <div style={styles.receiptPaymentMethod}>
                  Payment Method: {currentReceipt.payment_method || 'Online Payment'}
                </div>
                <div style={styles.receiptTransactionId}>
                  Transaction ID: {currentReceipt.razorpay_payment_id || 'N/A'}
                </div>
                <div style={styles.receiptQrCode}>
                  <MdQrCode style={styles.receiptQrIcon} />
                  <span style={styles.receiptQrText}>QR Code for Verification</span>
                </div>
              </div>
              
              <div style={styles.receiptFooter}>
                <p style={styles.footerText}>This is a computer-generated receipt and does not require a signature.</p>
                <p style={styles.footerText}>For any queries, please contact our support team.</p>
                <p style={styles.footerText}>© {new Date().getFullYear()} Campus1 Educational Services. All rights reserved.</p>
              </div>
            </div>
            
            <div style={styles.receiptActions}>
              <button style={styles.receiptPrintButton} onClick={printReceipt}>
                <MdPrint style={styles.buttonIcon} /> <span style={styles.buttonText}>Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const styles = {
  paymentContainer: {
    padding: "16px",
    backgroundColor: "#fff",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(17,24,39,0.06)",
    border: "1px solid rgba(226,232,240,0.9)",
    maxWidth: "100%",
    margin: "0 auto",
  },
  paymentHeader: {
    marginBottom: "16px",
  },
  paymentTitle: {
    display: "flex",
    alignItems: "center",
    marginBottom: "8px",
  },
  paymentIcon: {
    fontSize: "24px",
    marginRight: "8px",
    color: "#2563eb",
  },
  paymentHeading: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "600",
    color: "#1e293b",
  },
  paymentSubtitle: {
    margin: 0,
    fontSize: "12px",
    color: "#64748b",
  },
  tabContainer: {
    marginBottom: "16px",
    overflowX: "auto",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    WebkitOverflowScrolling: "touch",
    paddingBottom: "8px",
  },
  tabScrollWrapper: {
    display: "flex",
    flexWrap: "nowrap",
    gap: "8px",
    minWidth: "max-content",
    borderBottom: "1px solid #e2e8f0",
  },
  tabButton: {
    display: "flex",
    alignItems: "center",
    padding: "8px 12px",
    background: "none",
    border: "none",
    borderBottom: "2px solid transparent",
    cursor: "pointer",
    fontWeight: "500",
    color: "#64748b",
    fontSize: "14px",
    whiteSpace: "nowrap",
  },
  activeTab: {
    display: "flex",
    alignItems: "center",
    padding: "8px 12px",
    background: "none",
    border: "none",
    borderBottom: "2px solid #2563eb",
    cursor: "pointer",
    fontWeight: "600",
    color: "#2563eb",
    fontSize: "14px",
    whiteSpace: "nowrap",
  },
  tabIcon: {
    marginRight: "6px",
    fontSize: "18px",
  },
  tabContent: {
    minHeight: "300px",
  },
  profileContainer: {
    display: "flex",
    flexDirection: "column",
  },
  profileHeader: {
    marginBottom: "16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  profileCard: {
    backgroundColor: "#f8fafc",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    padding: "16px",
  },
  profileInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "12px",
    borderBottom: "1px solid #e2e8f0",
    gap: "12px",
  },
  profileAvatar: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    backgroundColor: "#e2e8f0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
    overflow: "hidden",
    border: "3px solid #fff",
    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
  },
  profilePicture: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  avatarIcon: {
    fontSize: "48px",
    color: "#64748b",
  },
  profileDetails: {
    textAlign: "center",
  },
  profileName: {
    margin: "0 0 4px 0",
    fontSize: "20px",
    fontWeight: "600",
    color: "#1e293b",
  },
  profileMeta: {
    margin: 0,
    fontSize: "14px",
    color: "#64748b",
  },
  profileSections: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  profileSection: {
    backgroundColor: "#fff",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    padding: "12px",
  },
  profileSectionTitle: {
    margin: "0 0 12px 0",
    fontSize: "16px",
    fontWeight: "600",
    color: "#334155",
  },
  profileInfoGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  profileInfoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  profileInfoLabel: {
    fontWeight: "600",
    color: "#4b5563",
    fontSize: "12px",
  },
  profileInfoValue: {
    color: "#1f2937",
    fontSize: "14px",
  },
  profileActions: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginTop: "12px",
  },
  viewHistoryButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "8px 16px",
    backgroundColor: "#f1f5f9",
    color: "#334155",
    border: "#cbd5e1",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "600",
    color: "#1e293b",
  },
  balanceCard: {
    padding: "16px",
    backgroundColor: "#f8fafc",
    borderRadius: "8px",
    border:  "#e2e8f0",
  },
  balanceHeader: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "12px",
  },
  balanceTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "600",
    color: "#334155",
  },
  balanceAmount: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    fontWeight: "700",
  },
  balanceIcon: {
    fontSize: "20px",
    marginRight: "6px",
    color: "#10b981",
  },
  balanceValue: {
    color: "#0f9d58",
  },
  balanceDue: {
    margin: 0,
    fontSize: "12px",
    color: "#64748b",
    textAlign: "center",
  },
  dueDate: {
    color: "#1e293b",
  },
  payNowButton: {
    padding: "8px 16px",
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
    textAlign: "center",
  },
  historyContainer: {},
  upcomingContainer: {},
  paymentsTable: {
    marginTop: "12px",
    border: "#e2e8f0",
    borderRadius: "8px",
    overflowX: "auto",
    scrollbarWidth: "thin",
  },
  tableHeader: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr",
    padding: "8px 12px",
    backgroundColor: "#f8fafc",
    fontWeight: "600",
    borderBottom: "#e2e8f0",
    color: "#334155",
    fontSize: "12px",
    minWidth: "600px",
  },
  tableRow: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr 1fr 1fr 1fr",
    padding: "8px 12px",
    borderBottom: "#f1f5f9",
    minWidth: "600px",
  },
  tableCell: {
    display: "flex",
    alignItems: "center",
    color: "#1e293b",
    fontSize: "12px",
    flexWrap: "wrap",
    whiteSpace: "normal",
    wordBreak: "break-word",
    gap: "4px",
  },
  statusCompleted: {
    color: "#10b981",
    fontWeight: "600",
    fontSize: "12px",
  },
  statusPending: {
    color: "#f59e0b",
    fontWeight: "600",
    fontSize: "12px",
  },
  statusFailed: {
    color: "#ef4444",
    fontWeight: "600",
    fontSize: "12px",
  },
  statusScheduled: {
    color: "#3b82f6",
    fontWeight: "600",
    fontSize: "12px",
  },
  payButton: {
    padding: "6px 12px",
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
  },
  receiptButton: {
    display: "flex",
    alignItems: "center",
    padding: "6px 12px",
    backgroundColor: "#f1f5f9",
    color: "#334155",
    border: "#cbd5e1",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
  },
  downloadButton: {
    display: "flex",
    alignItems: "center",
    padding: "6px 12px",
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
  },
  buttonIcon: {
    marginRight: "4px",
    fontSize: "14px",
  },
  buttonText: {
    fontSize: "12px",
  },
  actionButtons: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
    rowGap: "8px",
    justifyContent: "flex-start",
  },
  noAction: {
    color: "#9ca3af",
    fontSize: "12px",
  },
  noDataMessage: {
    padding: "20px",
    textAlign: "center",
    color: "#6b7280",
    fontStyle: "italic",
    fontSize: "12px",
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "200px",
  },
  loadingSpinner: {
    width: "32px",
    height: "32px",
    border:  "#f3f4f6",
    borderTop:  "#2563eb",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    marginBottom: "12px",
  },
  errorContainer: {
    padding: "16px",
    textAlign: "center",
    backgroundColor: "#fef2f2",
    borderRadius: "8px",
    border: "#fecaca",
  },
  errorTitle: {
    margin: "0 0 8px 0",
    fontSize: "16px",
    fontWeight: "600",
    color: "#b91c1c",
  },
  errorMessage: {
    margin: "0 0 12px 0",
    fontSize: "12px",
    color: "#7f1d1d",
  },
  retryButton: {
    padding: "8px 16px",
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
  },
  receiptModal: {
    position: "fixed",
    top: "0",
    left: "0",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    zIndex: "1000",
    overflowY: "auto",
  },
  receiptModalContent: {
    backgroundColor: "#fff",
    borderRadius: "8px",
    width: "100%",
    maxWidth: "600px",
    margin: "16px",
    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
  },
  receiptModalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 16px",
    borderBottom: "#e2e8f0",
  },
  receiptModalTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "600",
    color: "#1e293b",
  },
  closeButton: {
    background: "none",
    border: "none",
    fontSize: "20px",
    cursor: "pointer",
    color: "#6b7280",
  },
  receiptContainer: {
    padding: "16px",
  },
  receiptHeader: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "12px",
    borderBottom: "#e2e8f0",
  },
  receiptLogo: {
    display: "flex",
    alignItems: "center",
    marginBottom: "8px",
  },
  receiptLogoIcon: {
    fontSize: "24px",
    color: "#2563eb",
    marginRight: "6px",
  },
  receiptLogoText: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#2563eb",
  },
  receiptTitle: {
    textAlign: "center",
  },
  receiptTitleH1: {
    margin: "0 0 4px 0",
    fontSize: "18px",
    fontWeight: "700",
    color: "#1f2937",
  },
  receiptTitleP: {
    margin: 0,
    fontSize: "12px",
    color: "#6b7280",
  },
  receiptDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "16px",
    padding: "12px",
    backgroundColor: "#f9fafb",
    borderRadius: "6px",
  },
  receiptDetailItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  receiptDetailLabel: {
    fontWeight: "600",
    color: "#4b5563",
    fontSize: "12px",
  },
  receiptDetailValue: {
    color: "#1f2937",
    fontSize: "12px",
  },
  receiptSection: {
    marginBottom: "16px",
  },
  receiptSectionHeader: {
    display: "flex",
    alignItems: "center",
    marginBottom: "8px",
  },
  receiptSectionIcon: {
    fontSize: "16px",
    color: "#2563eb",
    marginRight: "6px",
  },
  receiptSectionTitle: {
    margin: 0,
    fontSize: "14px",
    fontWeight: "600",
    color: "#1f2937",
  },
  receiptInfoGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "12px",
    backgroundColor: "#f9fafb",
    borderRadius: "6px",
  },
  receiptInfoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  receiptInfoLabel: {
    fontWeight: "600",
    color: "#4b5563",
    fontSize: "12px",
  },
  receiptInfoValue: {
    color: "#1f2937",
    fontSize: "12px",
  },
  receiptPaymentSection: {
    padding: "16px",
    backgroundColor: "#f9fafb",
    borderRadius: "6px",
    textAlign: "center",
    marginBottom: "16px",
  },
  receiptAmount: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#0f9d58",
    margin: "0 0 12px 0",
  },
  receiptStatusContainer: {
    marginBottom: "12px",
  },
  receiptStatus: {
    display: "inline-block",
    padding: "4px 8px",
    borderRadius: "16px",
    fontSize: "12px",
    fontWeight: "600",
  },
  receiptPaymentMethod: {
    fontSize: "12px",
    color: "#4b5563",
    margin: "0 0 8px 0",
  },
  receiptTransactionId: {
    fontSize: "12px",
    color: "#6b7280",
    margin: "0 0 12px 0",
  },
  receiptQrCode: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    width: "80px",
    height: "80px",
    backgroundColor: "#f3f4f6",
    borderRadius: "6px",
    margin: "0 auto",
  },
  receiptQrIcon: {
    fontSize: "36px",
    color: "#9ca3af",
    marginBottom: "4px",
  },
  receiptQrText: {
    fontSize: "8px",
    color: "#6b7280",
    textAlign: "center",
  },
  receiptFooter: {
    textAlign: "center",
    padding: "12px",
    fontSize: "10px",
    color: "#6b7280",
    borderTop:  "#e2e8f0",
  },
  footerText: {
    margin: "0 0 6px 0",
  },
  receiptActions: {
    display: "flex",
    justifyContent: "center",
    gap: "12px",
    padding: "12px 16px",
    borderTop:  "#e2e8f0",
  },
  receiptPrintButton: {
    display: "flex",
    alignItems: "center",
    padding: "8px 12px",
    backgroundColor: "#f3f4f6",
    color: "#4b5563",
    border:  "#d1d5db",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
  },
  editButton: {
    display: "flex",
    alignItems: "center",
    padding: "6px 12px",
    backgroundColor: "#f1f5f9",
    color: "#334155",
    border:  "#cbd5e1",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
  },
  saveButton: {
    display: "flex",
    alignItems: "center",
    padding: "6px 12px",
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
    marginRight: "8px",
  },
  cancelButton: {
    display: "flex",
    alignItems: "center",
    padding: "6px 12px",
    backgroundColor: "#f1f5f9",
    color: "#334155",
    border:  "#cbd5e1",
    borderRadius: "6px",
    fontWeight: "500",
    cursor: "pointer",
    fontSize: "12px",
  },
  editActions: {
    display: "flex",
  },
  editForm: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  formLabel: {
    fontWeight: "600",
    color: "#4b5563",
    fontSize: "12px",
  },
  formInput: {
    padding: "8px 12px",
    border:  "#d1d5db",
    borderRadius: "6px",
    fontSize: "12px",
    color: "#1f2937",
  },
  formTextarea: {
    padding: "8px 12px",
    border: "#d1d5db",
    borderRadius: "6px",
    fontSize: "12px",
    color: "#1f2937",
    resize: "vertical",
  },
  formSelect: {
    padding: "8px 12px",
    border:  "#d1d5db",
    borderRadius: "6px",
    fontSize: "12px",
    color: "#1f2937",
    backgroundColor: "#fff",
  },
  smallSpinner: {
    width: "14px",
    height: "14px",
    border:  "#f3f4f6",
    borderTop:  "#2563eb",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    marginRight: "6px",
  },
};

const styleSheet = document.styleSheets[0];
styleSheet.insertRule(`
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`, styleSheet.cssRules.length);
styleSheet.insertRule(`
  .tabContainer::-webkit-scrollbar {
    display: none;
  }
`, styleSheet.cssRules.length);

export default Payment;