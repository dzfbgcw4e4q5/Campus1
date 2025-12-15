import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Enroll.css';
import { processRazorpayPayment } from '../utils/razorpayService';
import { BASE_URL } from '../config';

const CollegeForm = () => {
  const initialState = {
    id: '',
    CustomerId: '',
    ColgId: '',
    Fname: '',
    Mname: '',
    Lname: '',
    Phone: '',
    Phone2: '',
    EmailId: '',
    Password: '',
    CountryId: '',
    StateId: '',
    CityId: '',
    Address: '',
    Pincode: '',
    Photo: null,
    GstNo: '',
    Roll: '',
    Status: '',
    CreatedBy: '',
    ModifiedBy: '',
    CreatedDate: '',
    ModifiedDate: '',
    Options: '',
    CatId: '',
    CourseId: '',
    Details: '',
    CourseFees: '',
    Period: '',
    PaidStatus: '',
    ColgId2: '',
    CourseId2: '',
    PartnerId: '',
    DegreeCourses: '',
    Approval: '',
    Dob: '',
    Gender: '',
    StudChoice: '',
    ExpertRating: '4.2',
    Tokens: '',
    latitude: '',
    longitude: '',
    AadharCard: null,
    PanCard: null,
    Religion: '',
    Cast: '',
    Nationality: '',
    FatherName: '',
    FatherOccupation: '',
    FatherPhone: '',
    Address2: '',
    SscYear: '',
    SscPercentage: '',
    SscInstitution: '',
    SscMarksheet: null,
    SscLeaving: null,
    HsscYear: '',
    HsscPercentage: '',
    HsscInstitution: '',
    HsscMarksheet: null,
    HsscLeaving: null,
    GradYear: '',
    GradPercentage: '',
    GradInstitution: '',
    GradMarksheet: null,
    GradLeaving: null,
    PgYear: '',
    PgPercentage: '',
    PgInstitution: '',
    PgMarksheet: null,
    PgLeaving: null,
    UniversityId: '',
    CreatedTime: '',
    url: '',
    ContactPersonName: '',
    Designation: '',
  };

  const steps = ['Basic, Contact & Address', 'Academic Details', 'Documents & Misc'];

  const [values, setValues] = useState({ ...initialState });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(0);
  const navigate = useNavigate(); // Hook for navigation

  // Define required fields for each step
  const requiredFieldsByStep = {
    0: ['Fname', 'Lname','Gender','Dob', 'Phone', 'EmailId', 'Address', 'Pincode'],
    1: ['SscYear', 'SscPercentage', 'SscInstitution'],
    2: [] // No required fields in the last step
  };

  // Auto-fill from navigation state and fetch referral_id for PartnerId
const location = useLocation();
useEffect(() => {
  const student = JSON.parse(localStorage.getItem('user'));
  if (student && student.email) {
    setValues((prev) => ({ ...prev, EmailId: student.email }));
    fetch(`${BASE_URL}/api/auth/student-by-email?email=${encodeURIComponent(student.email)}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log('Student data:', data);
        if (data && data.username && data.mobile_number) {
          const [Fname, ...rest] = data.username.split(' ');
          const Lname = rest.join(' ');
          setValues((prev) => ({
            ...prev,
            Fname: Fname || prev.Fname,
            Lname: Lname || prev.Lname,
            Phone: data.mobile_number || prev.Phone,
            PartnerId: data.referral_id || prev.PartnerId,
          }));
        }
      })
      .catch((error) => {
        console.error('Error fetching student data:', error);
      });
  }
  
  // Get program data from navigation state
  const locationState = location?.state;
  
  // Case 1: If we have the full program object
  if (locationState?.program) {
    const program = locationState.program;
    console.log('Setting values from program object:', program);
    
    // Try multiple possible field names for college ID
    const collegeId = program.program_id || program.colg_id || program.ColgId || 
                     program.college_id || program.CollegeId || '';
    
    setValues((prev) => ({
      ...prev,
      // Unique identifiers - CRITICAL for distinguishing same-name courses
      ColgId: collegeId,
      UniversityId: String(program.university_name || prev.UniversityId || ''),
      DegreeCourses: program.course_name || prev.DegreeCourses,
      CourseId: String(program.id || prev.CourseId || ''), // This is the UNIQUE database ID
      CourseFees: String(program.price_amount || prev.CourseFees || ''),
      Period: String(program.price_period || prev.Period || ''),
      // Add specialization if available to distinguish courses
      CourseSpecialization: program.specialization || '',
      // Add other distinguishing fields
      ModeOfProgram: program.mode_of_program || '',
      ScheduleType: program.schedule_type || '',
    }));
  }
  // Case 2: If we have an ID, fetch the specific program
  else if (locationState?.id) {
    console.log('Fetching specific program by ID:', locationState.id);
    fetch(`${BASE_URL}/api/study-abroad?id=${locationState.id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log('API response for specific program:', data);
        
        let abroad = null;
        // Handle different API response structures
        if (data.programs && Array.isArray(data.programs)) {
          abroad = data.programs.find(p => p.id == locationState.id) || data.programs[0];
        } else if (Array.isArray(data)) {
          abroad = data.find(p => p.id == locationState.id) || data[0];
        } else if (data) {
          abroad = data;
        }
        
        if (abroad) {
          // Try multiple possible field names for college ID
          const collegeId = abroad.program_id || abroad.colg_id || abroad.ColgId || 
                           abroad.college_id || abroad.CollegeId || '';
          
          console.log('College ID found:', collegeId);
          
          setValues((prev) => ({
            ...prev,
            ColgId: collegeId,
            UniversityId: String(abroad.university_name || prev.UniversityId || ''),
            DegreeCourses: abroad.course_name || prev.DegreeCourses,
            CourseId: String(abroad.id || prev.CourseId || ''),
            CourseFees: String(abroad.price_amount || prev.CourseFees || ''),
            Period: String(abroad.price_period || prev.Period || ''),
            CourseSpecialization: abroad.specialization || '',
          }));
        }
      })
      .catch((error) => {
        console.error('Error fetching program:', error);
      });
  }
  // Case 3: If we have university and course name but multiple exist
  else if (locationState?.university_name && locationState?.course_name) {
    console.log('Fetching program by university and course name:', locationState.university_name, locationState.course_name);
    
    // Add specialization to query if available
    const specializationParam = locationState.specialization ? 
      `&specialization=${encodeURIComponent(locationState.specialization)}` : '';
    
    fetch(`${BASE_URL}/api/study-abroad?university_name=${encodeURIComponent(locationState.university_name)}&course=${encodeURIComponent(locationState.course_name)}${specializationParam}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log('API response for university/course:', data);
        
        let abroad = null;
        if (data.programs && Array.isArray(data.programs)) {
          // If we have a specific program_id, use it
          if (locationState.program_id) {
            abroad = data.programs.find(p => p.program_id == locationState.program_id);
          }
          // If not, take the first active one
          if (!abroad && data.programs.length > 0) {
            abroad = data.programs[0];
          }
        }
        
        if (abroad) {
          // Try multiple possible field names for college ID
          const collegeId = abroad.program_id || abroad.colg_id || abroad.ColgId || 
                           abroad.college_id || abroad.CollegeId || '';
          
          console.log('College ID found:', collegeId);
          
          setValues((prev) => ({
            ...prev,
            ColgId: collegeId,
            UniversityId: String(abroad.university_name || prev.UniversityId || ''),
            DegreeCourses: abroad.course_name || prev.DegreeCourses,
            CourseId: String(abroad.id || prev.CourseId || ''),
            CourseFees: String(abroad.price_amount || prev.CourseFees || ''),
            Period: String(abroad.price_period || prev.Period || ''),
            CourseSpecialization: abroad.specialization || '',
          }));
        } else {
          console.warn('No matching program found for:', locationState.university_name, locationState.course_name);
        }
      })
      .catch((error) => {
        console.error('Error fetching by name:', error);
      });
  }
}, [location]);

  // Function to calculate minimum SSC year based on DOB
  const getMinSscYear = (dob) => {
    if (!dob) return 2000; // Default fallback
    
    try {
      const birthDate = new Date(dob);
      // Assuming SSC is completed at age 14-16, add 14 years to birth date
      const minSscDate = new Date(birthDate);
      minSscDate.setFullYear(minSscDate.getFullYear() + 14);
      
      return minSscDate.getFullYear();
    } catch (error) {
      console.error('Error calculating minimum SSC year:', error);
      return 2000; // Default fallback
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setValues((prev) => ({ ...prev, [name]: files && files.length ? files[0] : null }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateSscYear = (year) => {
  const currentYear = new Date().getFullYear();
  const minYear = 1980;
  const maxYear = currentYear - 2;
  
  if (!year) return false;
  const yearNum = parseInt(year);
  return yearNum >= minYear && yearNum <= maxYear;
};


// New function to validate date of birth
  const validateDateOfBirth = (dob) => {
    if (!dob) return false;
    
    const birthDate = new Date(dob);
    const today = new Date();
    
    // Calculate age
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    // Adjust age if birthday hasn't occurred yet this year
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    // Return true if age is 14 or more
    return age >= 14;
  };

  const validateSscPercentage = (percentage) => {
    if (!percentage) return false;
    const percentageNum = parseFloat(percentage);
    return percentageNum >= 0 && percentageNum <= 100;
  };

  const validate = (requiredKeys) => {
    const newErrors = {};
    requiredKeys.forEach((key) => {
      const v = values[key];
      if (!v || (typeof v === 'string' && v.trim() === '')) {
        newErrors[key] = `${key.replace(/([A-Z])/g, ' $1').trim()} is required`;
      }
    });

    if (values.EmailId && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.EmailId)) {
      newErrors.EmailId = 'Invalid email';
    }
    if (values.Phone && !/^\+?[0-9\-\s]{7,15}$/.test(values.Phone)) {
      newErrors.Phone = 'Invalid phone';
    }
    if (values.Pincode && !/^[0-9]{6}$/.test(values.Pincode)) {
      newErrors.Pincode = 'Invalid pincode';
    }

    // Dynamic SSC year validation based on DOB
    if (values.SscYear) {
      const currentYear = new Date().getFullYear();
      const minYear = getMinSscYear(values.Dob);
      
      if (values.SscYear < minYear) {
        newErrors.SscYear = `SSC Year must be ${minYear} or later (based on your Date of Birth)`;
      } else if (values.SscYear > currentYear) {
        newErrors.SscYear = `SSC Year cannot be in the future`;
      }
    }
    
    if (values.SscPercentage && !validateSscPercentage(values.SscPercentage)) {
      newErrors.SscPercentage = 'SSC Percentage must be between 0 and 100';
    }

    // Add validation for date of birth
    if (values.Dob && !validateDateOfBirth(values.Dob)) {
      newErrors.Dob = 'You must be at least 14 years old';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    
    const requiredKeys = requiredFieldsByStep[step] || [];
    if (!validate(requiredKeys)) return;
    
    setTimeout(() => {
      setStep((s) => Math.min(s + 1, steps.length - 1));
    }, 0);
  };

  const handleBack = () => setStep((s) => Math.max(s - 1, 0));

  const handleReset = () => {
    setValues({ ...initialState });
    setErrors({});
    setSubmitted(false);
    setStep(0);
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setSubmitted(false);

  if (step < steps.length - 1) {
    handleNext(e);
    return;
  }

  // Validate all required fields from all steps
  const allRequiredFields = [
    ...requiredFieldsByStep[0],
    ...requiredFieldsByStep[1],
    ...requiredFieldsByStep[2]
  ];
  if (!validate(allRequiredFields)) return;

  try {
    // 1. First, validate the form WITHOUT saving to database
    const formData = new FormData();
    
    // Add all form values
    Object.keys(values).forEach((k) => {
      const v = values[k];
      if (v !== null && v !== undefined && !(v instanceof File)) {
        formData.append(k, v);
      }
    });

    // Add files to formData
    const fileKeys = [
      'Photo', 'AadharCard', 'PanCard',
      'SscMarksheet', 'SscLeaving', 'HsscMarksheet', 'HsscLeaving',
      'GradMarksheet', 'GradLeaving', 'PgMarksheet', 'PgLeaving'
    ];
    fileKeys.forEach((k) => {
      const f = values[k];
      if (f instanceof File) formData.append(k, f);
    });

    // Send validation request (no paymentId means just validate)
    const validateResp = await fetch(`${BASE_URL}/api/students/enroll`, {
      method: 'POST',
      body: formData,
    });

    const validationData = await validateResp.json();
    console.log('Form validation response:', validationData);

    if (!validationData.success) {
      alert(validationData.message || 'Form validation failed');
      return;
    }

    if (!validationData.requiresPayment) {
      alert('Unexpected response from server');
      return;
    }

    // 2. Proceed to payment
    const amountNumber = Number(values.CourseFees || 0);
    
    try {
      const payResult = await processRazorpayPayment({
        amount: isNaN(amountNumber) ? 0 : amountNumber,
        currency: 'INR',
        program_title: values?.DegreeCourses || 'Course Enrollment',
        university: values?.UniversityId ? String(values.UniversityId) : '',
        customer_name: `${values.Fname || ''} ${values.Lname || ''}`.trim(),
        email: values.EmailId || '',
        plan_details: {
          course_id: values?.CourseId || null,
          period: values?.Period || null,
        },
      });

      if (payResult?.success && payResult?.paymentId) {
        // 3. Payment successful - now save to database WITH paymentId
        const finalFormData = new FormData();
        
        // Add all form values again
        Object.keys(values).forEach((k) => {
          const v = values[k];
          if (v !== null && v !== undefined && !(v instanceof File)) {
            finalFormData.append(k, v);
          }
        });
        
        // Add files again
        fileKeys.forEach((k) => {
          const f = values[k];
          if (f instanceof File) finalFormData.append(k, f);
        });
        
        // Add payment ID
        finalFormData.append('paymentId', payResult.paymentId);
        
        console.log('Saving enrollment with payment ID:', payResult.paymentId);

        // --- REPLACE THE OLD BLOCK WITH THIS NEW ONE ---
        try {
          const finalResp = await fetch(`${BASE_URL}/api/students/enroll`, {
            method: 'POST',
            body: finalFormData,
          });

          if (!finalResp.ok) {
            throw new Error(`HTTP error! status: ${finalResp.status}`);
          }

          const finalData = await finalResp.json();
          console.log('Enrollment response:', finalData);

          if (finalData.success) {
            alert('Payment successful and enrollment completed!');
            // Navigate to home page after successful enrollment
            navigate('/');
            setSubmitted(true);
          } else {
            alert(`Payment successful but enrollment failed: ${finalData.message || 'Unknown error'}`);
          }
        } catch (error) {
          console.error('Enrollment submission error:', error);
          alert(`Payment successful but enrollment failed: ${error.message || 'Unknown error'}`);
        }
      } else {
        alert('Payment failed or cancelled. Enrollment not saved.');
        // User cancelled or payment failed - no database record created
      }
    } catch (paymentError) {
      console.error('Payment process error:', paymentError);
      alert(paymentError.message || 'Payment process failed. Please try again.');
    }
    
  } catch (err) {
    console.error('Enrollment process error:', err);
    alert('Failed to submit enrollment. Please try again.');
  }
};

  const readOnlyFields = [
    'ColgId', 'ColgId2', 'UniversityId', 'CourseId', 'CourseId2',
    'DegreeCourses', 'Period', 'CatId', 'PartnerId', 'Approval',
    'CourseFees', 'PaidStatus', 'GstNo'
  ];

  const renderInput = (name, label, type = 'text', options = null) => {
    const isRequired = requiredFieldsByStep[step].includes(name);
    let validationHint = null;
    
    if (name === 'SscYear') {
      const minYear = getMinSscYear(values.Dob);
      validationHint = `Must be ${minYear} or later (based on your Date of Birth)`;
    } else if (name === 'SscPercentage') {
      validationHint = 'Must be between 0 and 100';
    } else if (name === 'Dob') {
      validationHint = 'You must be at least 14 years old';
    }
    
    return (
      <div className="form-group">
        <label className="form-label" htmlFor={name}>
          {label}
          {isRequired && <span className="required-asterisk">*</span>}
        </label>
        {type === 'select' ? (
          <select
            id={name}
            name={name}
            value={values[name] ?? ''}
            onChange={handleChange}
            className={`form-input ${errors[name] ? 'form-error' : ''}`}
            disabled={readOnlyFields.includes(name)}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        ) : type === 'file' ? (
          <input
            type="file"
            id={name}
            name={name}
            onChange={handleFileChange}
            className={`form-input ${errors[name] ? 'form-error' : ''}`}
          />
        ) : (
          <>
            <input
              type={type}
              id={name}
              name={name}
              value={values[name] ?? ''}
              onChange={handleChange}
              className={`form-input ${errors[name] ? 'form-error' : ''}`}
              placeholder={`Enter ${label}`}
              readOnly={readOnlyFields.includes(name) || name === 'EmailId' || name === 'Fname' || name === 'Lname' || name === 'Phone'}
            />
            {validationHint && (
              <div className="validation-hint">{validationHint}</div>
            )}
          </>
        )}
        {errors[name] && <div className="error-message">{errors[name]}</div>}
      </div>
    );
  };

  return (
    <div className="auth-card">
      <h1>Registration Form</h1>
      {submitted && (
        <div className="success-message">
          Form submitted successfully! Resetting...
        </div>
      )}
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="stepper">
          {steps.map((label, index) => (
            <div
              key={label}
              className={`step ${step === index ? 'active' : ''}`}
              onClick={() => {
                // Only allow navigation to completed steps or the next step
                if (index <= step || index === step + 1) {
                  if (index > step) {
                    // Validate current step before moving forward
                    const requiredKeys = requiredFieldsByStep[step] || [];
                    if (validate(requiredKeys)) {
                      setStep(index);
                    }
                  } else {
                    setStep(index);
                  }
                }
              }}
            >
              {label}
            </div>
          ))}
        </div>
        {step === 0 && (
          <>
            <div className="form-section">
              <h2>Personal Information</h2>
              <div className="form-grid">
                {renderInput('Fname', 'First Name')}
                {renderInput('Mname', 'Middle Name')}
                {renderInput('Lname', 'Last Name')}
                {renderInput('Dob', 'Date of Birth', 'date')}
                {renderInput('Gender', 'Gender', 'select', [
                  { value: '', label: 'Select Gender' },
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                  { value: 'Other', label: 'Other' },
                ])}
                {renderInput('Nationality', 'Nationality')}
                {renderInput('Religion', 'Religion')}
                {renderInput('Cast', 'Caste')}
                {renderInput('StudChoice', 'Student Choice')}
              </div>
            </div>
            <div className="form-section">
              <h2>Contact Information</h2>
              <div className="form-grid">
                {renderInput('Phone', 'Phone')}
                {renderInput('Phone2', 'Alternate Phone')}
                {renderInput('EmailId', 'Email', 'email')}
                {renderInput('Address', 'Address')}
                {renderInput('Address2', 'Address 2')}
                {renderInput('CityId', 'City Id', 'number')}
                {renderInput('StateId', 'State Id')}
                {renderInput('CountryId', 'Country Id', 'number')}
                {renderInput('Pincode', 'Pincode')}
                {renderInput('latitude', 'Latitude')}
                {renderInput('longitude', 'Longitude')}
              </div>
            </div>
            <div className="form-section">
              <h2>Family / Guardian Information</h2>
              <div className="form-grid">
                {renderInput('FatherName', 'Father Name')}
                {renderInput('FatherOccupation', 'Father Occupation')}
                {renderInput('FatherPhone', 'Father Phone')}
              </div>
            </div>
            <div className="form-section">
              <h2>Documents / Identity</h2>
              <div className="form-grid">
                {renderInput('Photo', 'Photo', 'file')}
                {renderInput('AadharCard', 'Aadhar Card', 'file')}
                {renderInput('PanCard', 'PAN Card', 'file')}
              </div>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <div className="form-section">
              <h2>Academic Details</h2>
              <div className="form-grid">
                {renderInput('SscYear', 'SSC Year')}
                {renderInput('SscPercentage', 'SSC %')}
                {renderInput('SscInstitution', 'SSC Institution')}
                {renderInput('SscMarksheet', 'SSC Marksheet', 'file')}
                {renderInput('SscLeaving', 'SSC Leaving', 'file')}
              </div>
              <div className="form-grid">
                {renderInput('HsscYear', 'HSSC Year')}
                {renderInput('HsscPercentage', 'HSSC %')}
                {renderInput('HsscInstitution', 'HSSC Institution')}
                {renderInput('HsscMarksheet', 'HSSC Marksheet', 'file')}
                {renderInput('HsscLeaving', 'HSSC Leaving', 'file')}
              </div>
              <div className="form-grid">
                {renderInput('GradYear', 'Graduation Year')}
                {renderInput('GradPercentage', 'Graduation %')}
                {renderInput('GradInstitution', 'Graduation Institution')}
                {renderInput('GradMarksheet', 'Graduation Marksheet', 'file')}
                {renderInput('GradLeaving', 'Graduation Leaving', 'file')}
              </div>
              <div className="form-grid">
                {renderInput('PgYear', 'PG Year')}
                {renderInput('PgPercentage', 'PG %')}
                {renderInput('PgInstitution', 'PG Institution')}
                {renderInput('PgMarksheet', 'PG Marksheet', 'file')}
                {renderInput('PgLeaving', 'PG Leaving', 'file')}
              </div>
            </div>
            <div className="form-section">
              <h2>Course / College / University</h2>
              <div className="form-grid">
                {renderInput('ColgId', 'College Id')}
                {renderInput('ColgId2', 'College Id 2')}
                {renderInput('UniversityId', 'University Id')}
                {renderInput('CourseId', 'Course Id')}
                {renderInput('CourseId2', 'Course Id 2')}
                {renderInput('DegreeCourses', 'Degree Courses')}
                {renderInput('Period', 'Period')}
                {renderInput('CatId', 'Cat Id')}
                {renderInput('PartnerId', 'Partner Id')}
                {renderInput('Approval', 'Approval')}
              </div>
            </div>
            <div className="form-section">
              <h2>Finance / Fees</h2>
              <div className="form-grid">
                {renderInput('CourseFees', 'Course Fees', 'number')}
                {renderInput('PaidStatus', 'Paid Status', 'number')}
                {renderInput('GstNo', 'GST Number')}
              </div>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <div className="form-section">
              <h2>Business / Corporate Fields</h2>
              <div className="form-grid">
                {renderInput('ContactPersonName', 'Contact Person Name')}
                {renderInput('Designation', 'Designation')}
              </div>
            </div>
            <div className="form-section">
              <h2>System / Metadata</h2>
              <div className="form-grid">
                {renderInput('Password', 'Password', 'password')}
                {renderInput('Status', 'Status', 'number')}
                {renderInput('ExpertRating', 'Expert Rating', 'number')}
                {renderInput('Tokens', 'Tokens')}
                {renderInput('Options', 'Options')}
                {renderInput('CreatedBy', 'Created By')}
                {renderInput('ModifiedBy', 'Modified By')}
                {renderInput('CreatedTime', 'Created Time', 'time')}
                {renderInput('url', 'Website URL', 'url')}
              </div>
            </div>
          </>
        )}
        <div className="form-actions">
          {step > 0 && (
            <button type="button" className="btn btn-outlined" onClick={handleBack}>
              Previous
            </button>
          )}
          {step < steps.length - 1 ? (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              Next
            </button>
          ) : (
            <button type="submit" className="btn btn-primary">
              Submit
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default CollegeForm;

