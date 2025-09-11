import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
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
    Photo2: null,
    Photo3: null,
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
    AadharCard2: null,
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

  // Auto-fill from navigation state (Programs -> Enroll)
  const location = useLocation();
  useEffect(() => {
    const student = JSON.parse(localStorage.getItem('student'));
    if (student && student.email) {
      setValues((prev) => ({ ...prev, EmailId: student.email }));
      // Fetch student details from backend using email
      fetch(`${BASE_URL}/api/auth/student-by-email?email=${encodeURIComponent(student.email)}`)
        .then((res) => res.ok ? res.json() : null)
        .then((data) => {
          if (data && data.username && data.mobile_number) {
            // Split username into Fname and Lname if possible
            const [Fname, ...rest] = data.username.split(' ');
            const Lname = rest.join(' ');
            setValues((prev) => ({
              ...prev,
              Fname: Fname || prev.Fname,
              Lname: Lname || prev.Lname,
              Phone: data.mobile_number || prev.Phone,
            }));
          }
        })
        .catch(() => {});
    }
    const program = location?.state?.program;
    if (program) {
      setValues((prev) => ({
        ...prev,
        ColgId: program.colg_id || prev.ColgId,
        UniversityId: String(program.university_name || prev.UniversityId || ''),
        DegreeCourses: program.course_name || prev.DegreeCourses,
        CourseId: String(program.id || prev.CourseId || ''),
        CourseFees: String(program.price_amount || prev.CourseFees || ''),
        Period: String(program.price_period || prev.Period || ''),
      }));
    }
  }, [location]);
  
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
    if (values.Pincode && !/^[0-9]{4,10}$/.test(values.Pincode)) {
      newErrors.Pincode = 'Invalid pincode';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    let requiredKeys = [];
    if (step === 0) {
      requiredKeys = ['Fname', 'Lname', 'Phone', 'EmailId', 'Address', 'Pincode'];
      if (!validate(requiredKeys)) return;
    } else if (step === 1) {
      requiredKeys = ['SscYear', 'SscPercentage', 'SscInstitution'];
      if (!validate(requiredKeys)) return;
    }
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

    const requiredKeys = [
      'Fname', 'Lname', 'Phone', 'EmailId', 'Address', 'Pincode',
      'SscYear', 'SscPercentage', 'SscInstitution'
    ];
    if (!validate(requiredKeys)) return;

    try {
      const formData = new FormData();
      Object.keys(values).forEach((k) => {
        const v = values[k];
        if (v !== null && v !== undefined && !(v instanceof File)) {
          formData.append(k, v);
        }
      });
      const fileKeys = [
        'Photo', 'Photo2', 'Photo3', 'AadharCard', 'AadharCard2',
        'SscMarksheet', 'SscLeaving', 'HsscMarksheet', 'HsscLeaving',
        'GradMarksheet', 'GradLeaving', 'PgMarksheet', 'PgLeaving'
      ];
      fileKeys.forEach((k) => {
        const f = values[k];
        if (f instanceof File) formData.append(k, f);
      });

      const resp = await fetch(`${BASE_URL}/api/students/enroll`, {
        method: 'POST',
        body: formData,
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ msg: 'Submission failed' }));
        alert(err.msg || 'Submission failed');
        return;
      }

      const data = await resp.json();
      console.log('Enrollment success:', data);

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
            enroll_id: data?.id || null,
            course_id: values?.CourseId || null,
            period: values?.Period || null,
          },
        });

        if (payResult?.success) {
          alert('Payment successful and verified!');
        } else {
          alert('Payment completed but verification failed or backend error.');
        }
      } catch (e) {
        console.error('Payment error:', e);
        alert(e.message || 'Payment cancelled or failed to start.');
      }

      setSubmitted(true);
      setTimeout(() => {
        handleReset();
      }, 1500);
    } catch (err) {
      console.error('Enrollment error:', err);
      alert('Failed to submit. Please try again.');
    }
  };

  const readOnlyFields = [
    'ColgId', 'ColgId2', 'UniversityId', 'CourseId', 'CourseId2',
    'DegreeCourses', 'Period', 'CatId', 'PartnerId', 'Approval',
    'CourseFees', 'PaidStatus', 'GstNo'
  ];

  const renderInput = (name, label, type = 'text', options = null) => (
    <div className="form-group">
      <label className="form-label" htmlFor={name}>{label}</label>
      {type === 'select' ? (
        <select
          id={name}
          name={name}
          value={values[name] ?? ''}
          onChange={handleChange}
          className={`form-input ${errors[name] ? 'form-error' : ''}`}
          disabled={step === 1 && readOnlyFields.includes(name)}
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
        <input
          type={type}
          id={name}
          name={name}
          value={values[name] ?? ''}
          onChange={handleChange}
          className={`form-input ${errors[name] ? 'form-error' : ''}`}
          placeholder={`Enter ${label}`}
          readOnly={(step === 1 && readOnlyFields.includes(name)) || name === 'EmailId'}
        />
      )}
      {errors[name] && <div className="error-message">{errors[name]}</div>}
    </div>
  );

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
              onClick={() => setStep(index)}
            >
              {label}
            </div>
          ))}
        </div>
        {step === 0 && (
          <>
            <div className="form-section">
              <h2>Primary & Identifiers</h2>
              <div className="form-grid">
                {renderInput('id', 'Id')}
                {renderInput('CustomerId', 'Customer Id', 'number')}
                {renderInput('Roll', 'Roll', 'number')}
              </div>
            </div>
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
                {renderInput('Photo2', 'Photo 2', 'file')}
                {renderInput('Photo3', 'Photo 3', 'file')}
                {renderInput('AadharCard', 'Aadhar Card', 'file')}
                {renderInput('AadharCard2', 'Aadhar Card 2', 'file')}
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
                {renderInput('PartnerId', 'Partner Id', 'number')}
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