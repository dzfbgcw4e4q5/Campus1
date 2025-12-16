const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = (db) => {
  const router = express.Router();
  
  // Ensure uploads directory exists
  const uploadsDir = path.join(__dirname, '..', 'Uploads');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  
// First, convert the saveUpload function to return a Promise
const saveUpload = (req, fieldName, prefix) => {
  return new Promise((resolve, reject) => {
    if (!req.files || !req.files[fieldName]) {
      return resolve(null);
    }
    
    const file = req.files[fieldName];
    const safeOrig = file.name.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const filename = `${prefix}_${fieldName}_${Date.now()}_${safeOrig}`;
    const dest = path.join(uploadsDir, filename);
    
    file.mv(dest, (err) => {
      if (err) return reject(err);
      resolve(filename);
    });
  });
};

// Convert the checkEnrollmentEligibility function to return a Promise
const checkEnrollmentEligibility = (email) => {
  return new Promise((resolve, reject) => {
    // Query for ALL enrollments (both completed and not completed)
    const sql = `
      SELECT e.id, e.created_at, e.course_completed, 
             p.duration_value, p.duration_unit
      FROM enroll e
      JOIN programs p ON e.course_id = p.id
      WHERE e.email = ?
    `;
    
    db.query(sql, [email], (err, results) => {
      if (err) return reject(err);
      
      // If no enrollments at all, user is eligible
      if (results.length === 0) return resolve(true);
      
      // Check each enrollment
      const now = new Date();
      let hasActiveEnrollment = false;
      
      for (const enrollment of results) {
        const enrollmentDate = new Date(enrollment.created_at);
        let endDate;
        
        // Calculate end date based on duration unit
        switch (enrollment.duration_unit) {
          case 'weeks':
            endDate = new Date(enrollmentDate);
            endDate.setDate(enrollmentDate.getDate() + (enrollment.duration_value * 7));
            break;
          case 'months':
            endDate = new Date(enrollmentDate);
            endDate.setMonth(enrollmentDate.getMonth() + enrollment.duration_value);
            break;
          case 'years':
            endDate = new Date(enrollmentDate);
            endDate.setFullYear(enrollmentDate.getFullYear() + enrollment.duration_value);
            break;
          default:
            endDate = new Date(enrollmentDate);
            endDate.setMonth(enrollmentDate.getMonth() + 1); // Default to 1 month
        }
        
        // Check if the enrollment is still active based on:
        // 1. Course is not completed AND duration hasn't passed
        // OR
        // 2. Course is completed BUT duration hasn't passed
        if (now < endDate) {
          hasActiveEnrollment = true;
          break;
        }
      }
      
      // User is eligible only if no active enrollments exist
      resolve(!hasActiveEnrollment);
    });
  });
};

// Now update the enrollment endpoint to use async/await properly
router.post('/students/enroll', async (req, res) => {
  try {
    const b = req.body || {};
    
    // Check if payment ID is provided (payment was successful)
    const paymentId = b.paymentId;
    
    // Normalize field names to handle both camelCase and snake_case
    const normalizedBody = {};
    for (const key in b) {
      // Skip paymentId from normalization
      if (key === 'paymentId') {
        normalizedBody[key] = b[key];
        continue;
      }
      const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      normalizedBody[camelKey] = b[key];
    }
    
    const body = normalizedBody;
    const email = body.EmailId;
    
    // Check if user is eligible to enroll
    const isEligible = await checkEnrollmentEligibility(email);
    
    if (!isEligible) {
      return res.status(400).json({ 
        success: false,
        message: 'You are not eligible to enroll in a new course. Please complete your current course and wait for the duration to end.' 
      });
    }
    
    // Minimal validation (always do this)
    const required = ['Fname', 'Lname', 'Phone', 'EmailId', 'Address', 'Pincode', 'SscYear', 'SscPercentage', 'SscInstitution'];
    for (const key of required) {
      if (!body[key] || String(body[key]).trim() === '') {
        return res.status(400).json({ 
          success: false,
          message: `${key} is required` 
        });
      }
    }
    
    // Validate email format
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid email format' 
      });
    }
    
    // Validate phone
    if (body.Phone && !/^\+?[0-9\-\s]{7,15}$/.test(body.Phone)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid phone number' 
      });
    }
    
    // If no payment ID, just return validation success
    if (!paymentId) {
      return res.status(200).json({ 
        success: true,
        message: 'Form validated successfully. Please proceed with payment.',
        requiresPayment: true
      });
    }
    
    const checkPaymentStatus = () => {
      return new Promise((resolve, reject) => {
        const sql = 'SELECT status FROM order_details WHERE razorpay_payment_id = ?';
        db.query(sql, [paymentId], (err, results) => {
          if (err) return reject(err);
          if (results.length === 0) return resolve(false);
          resolve(results[0].status === 'paid');
        });
      });
    };

    try {
      const isPaymentSuccessful = await checkPaymentStatus();
      if (!isPaymentSuccessful) {
        return res.status(400).json({ 
          success: false,
          message: 'Payment verification failed. Please try again.' 
        });
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
      return res.status(500).json({ 
        success: false,
        message: 'Error verifying payment. Please try again.' 
      });
    }    

    // =============================================================
    // === START: CORRECTED CODE BLOCK =============================
    // =============================================================

    // After successful payment, set the PaidStatus in the request body.
    // This ensures it gets correctly mapped to 'paid_status' in the database.
    body.PaidStatus = 'paid';

    // Set default status to "On Hold" if not provided
    if (!body.Status || String(body.Status).trim() === '') {
      body.Status = "On Hold";
    }
    
    // Save files if present
    const prefix = (email || 'student').replace(/[^a-zA-Z0-9_.-]/g, '_');
    const savedFiles = {};
    const fileFields = [
      'Photo', 'AadharCard', 'PanCard',
      'SscMarksheet', 'SscLeaving', 'HsscMarksheet', 'HsscLeaving',
      'GradMarksheet', 'GradLeaving', 'PgMarksheet', 'PgLeaving',
    ];
    
    // Process file uploads
    for (const f of fileFields) {
      savedFiles[f] = await saveUpload(req, f, prefix);
    }
    
    // Prepare DB values
    const username = `${(body.Fname || '').trim()} ${(body.Lname || '').trim()}`.trim() || email.trim();
    const mobile_number = (body.Phone || '').trim();
    
    // Hash password if provided, else generate one
    const rawPassword = body.Password && String(body.Password) ? String(body.Password) : Math.random().toString(36).slice(2, 10);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(rawPassword, salt);
    
    // Map of body fields to DB columns
    const map = {
      RollNo: 'roll_no',
      ColgId: 'colg_id',
      ColgId2: 'colg_id2',
      Fname: 'fname',
      Mname: 'mname',
      Lname: 'lname',
      Phone: 'phone',
      Phone2: 'phone2',
      CountryId: 'country_id',
      StateId: 'state_id',
      CityId: 'city_id',
      Address: 'address',
      Address2: 'address2',
      Pincode: 'pincode',
      Dob: 'dob',
      Gender: 'gender',
      Nationality: 'nationality',
      Religion: 'religion',
      Cast: 'caste',
      FatherName: 'father_name',
      FatherOccupation: 'father_occupation',
      FatherPhone: 'father_phone',
      latitude: 'latitude',
      longitude: 'longitude',
      SscYear: 'ssc_year',
      SscPercentage: 'ssc_percentage',
      SscInstitution: 'ssc_institution',
      HsscYear: 'hssc_year',
      HsscPercentage: 'hssc_percentage',
      HsscInstitution: 'hssc_institution',
      GradYear: 'grad_year',
      GradPercentage: 'grad_percentage',
      GradInstitution: 'grad_institution',
      PgYear: 'pg_year',
      PgPercentage: 'pg_percentage',
      PgInstitution: 'pg_institution',
      UniversityId: 'university_id',
      CourseId: 'course_id',
      CourseId2: 'course_id2',
      DegreeCourses: 'degree_courses',
      Period: 'period',
      CatId: 'cat_id',
      PartnerId: 'partner_id',
      Approval: 'approval',
      CourseFees: 'course_fees',
      PaidStatus: 'paid_status', // This will now correctly use 'paid'
      GstNo: 'gst_no',
      ContactPersonName: 'contact_person_name',
      Designation: 'designation',
      Status: 'status',
      ExpertRating: 'expert_rating',
      Tokens: 'tokens',
      Options: 'options',
      CreatedBy: 'created_by',
      ModifiedBy: 'modified_by',
      CreatedTime: 'created_time',
      url: 'url',
    };
    
    // Build insert columns and params
    const columns = [
      'username', 'email', 'password', 'mobile_number',
      ...Object.values(map),
      'photo', 'aadhar_card', 'pan_card',
      'ssc_marksheet', 'ssc_leaving', 'hssc_marksheet', 'hssc_leaving',
      'grad_marksheet', 'grad_leaving', 'pg_marksheet', 'pg_leaving',
    ];
    
    // Normalize field values before insert
    const normalizeDate = (v) => {
      if (v == null) return null;
      const s = String(v).trim();
      if (!s) return null;
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
      if (s.includes('T')) return s.split('T')[0];
      const d = new Date(s);
      if (!isNaN(d)) return d.toISOString().slice(0, 10);
      return null;
    };
    
    const normalizeValue = (col, raw) => {
      if (raw === undefined || raw === null) return null;
      let s = String(raw).trim();
      if (s === '') return null;
      if (col === 'dob') return normalizeDate(s);
      if (col === 'course_fees') {
        const n = parseFloat(s);
        return isNaN(n) ? null : n;
      }
      return s;
    };
    
    // CORRECTED VALUES ARRAY
    // The hardcoded 'paid' has been removed. The 'paid_status' is now handled correctly by the map.
    const values = [
      username,
      email,
      hashedPassword,
      mobile_number,
      ...Object.entries(map).map(([bodyKey, colName]) => normalizeValue(colName, body[bodyKey])),
      savedFiles.Photo || null,
      savedFiles.AadharCard || null,
      savedFiles.PanCard || null,
      savedFiles.SscMarksheet || null,
      savedFiles.SscLeaving || null,
      savedFiles.HsscMarksheet || null,
      savedFiles.HsscLeaving || null,
      savedFiles.GradMarksheet || null,
      savedFiles.GradLeaving || null,
      savedFiles.PgMarksheet || null,
      savedFiles.PgLeaving || null,
    ];
    
    // =============================================================
    // === END: CORRECTED CODE BLOCK ===============================
    // =============================================================
    
    const placeholders = columns.map(() => '?').join(', ');
    const sql = `INSERT INTO enroll (${columns.join(', ')}) VALUES (${placeholders})`;
    
    // Wrap db.query in a Promise to use with async/await
    const insertEnrollment = () => {
      return new Promise((resolve, reject) => {
        db.query(sql, values, (err, result) => {
          if (err) return reject(err);
          resolve(result);
        });
      });
    };
    
    const result = await insertEnrollment();
    
    // Update status to Active if roll_no is provided
    if (body.RollNo && body.RollNo.trim() !== '') {
      const updateStatus = () => {
        return new Promise((resolve, reject) => {
          db.query('UPDATE enroll SET status = "Active" WHERE id = ?', [result.insertId], (err) => {
            if (err) return reject(err);
            resolve();
          });
        });
      };
      await updateStatus();
    }
    
    res.status(201).json({ 
      success: true,
      message: 'Enrollment successful', 
      id: result.insertId,
      paymentVerified: true 
    });
    
} catch (e) {
  console.error('Enroll error:', e);
  
  return res.status(500).json({ 
    success: false,
    message: 'Server error during enrollment',
    details: e.sqlMessage || e.message 
  });
}
});
  
// GET /api/enroll - list all enroll records, optionally filtered by college ID
router.get('/enroll', (req, res) => {
  const { colg_id } = req.query;
  
  let sql = 'SELECT * FROM enroll ORDER BY id ASC';
  let params = [];
  
  // If college ID is provided, filter by it
  if (colg_id) {
    sql = 'SELECT * FROM enroll WHERE colg_id = ? ORDER BY id ASC';
    params = [colg_id];
  }
  
  db.query(sql, params, (err, rows) => {
    if (err) {
      console.error('Fetch error:', err);
      return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
    }
    
    // Format dates to local timezone
    const formattedRows = rows.map(row => {
      if (row.dob) {
        // Convert UTC date to local date string (YYYY-MM-DD)
        const dob = new Date(row.dob);
        // Adjust for timezone offset
        const localDob = new Date(dob.getTime() - dob.getTimezoneOffset() * 60000);
        row.dob = localDob.toISOString().split('T')[0];
      }
      
      // Format other dates if needed
      if (row.created_at) {
        const created = new Date(row.created_at);
        const localCreated = new Date(created.getTime() - created.getTimezoneOffset() * 60000);
        row.created_at = localCreated.toISOString().split('T')[0];
      }
      
      return row;
    });
    
    res.json(formattedRows);
  });
});

  // DELETE /api/enroll/:id - delete an enroll record
  router.delete('/enroll/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM enroll WHERE id = ?';
    db.query(sql, [id], (err, result) => {
      if (err) {
        console.error('Delete error:', err);
        return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: 'Student not found' });
      }
      res.json({ msg: 'Student deleted successfully' });
    });
  });
  
  // PUT /api/enroll/:id - update an enroll record
  router.put('/enroll/:id', (req, res) => {
    const { id } = req.params;
    const body = req.body || {};
    
    // First, fetch the current record to check existing values
    db.query('SELECT * FROM enroll WHERE id = ?', [id], (err, rows) => {
      if (err) {
        console.error('Fetch error:', err);
        return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
      }
      if (rows.length === 0) {
        return res.status(404).json({ msg: 'Student not found' });
      }
      const current = rows[0];
      
      // Create updates object with all possible fields
      const updates = {};
      
      // Basic fields
      if (body.fname !== undefined) updates.fname = body.fname;
      if (body.lname !== undefined) updates.lname = body.lname;
      if (body.mname !== undefined) updates.mname = body.mname;
      if (body.phone !== undefined) updates.phone = body.phone;
      if (body.phone2 !== undefined) updates.phone2 = body.phone2;
      if (body.email !== undefined) updates.email = body.email;
      if (body.username !== undefined) updates.username = body.username;
      
      // Address fields
      if (body.address !== undefined) updates.address = body.address;
      if (body.address2 !== undefined) updates.address2 = body.address2;
      if (body.pincode !== undefined) updates.pincode = body.pincode;
      if (body.city_id !== undefined) updates.city_id = body.city_id;
      if (body.state_id !== undefined) updates.state_id = body.state_id;
      if (body.country_id !== undefined) updates.country_id = body.country_id;
      if (body.latitude !== undefined) updates.latitude = body.latitude;
      if (body.longitude !== undefined) updates.longitude = body.longitude;
      
      // Personal info
      if (body.dob !== undefined) {
        let dd = String(body.dob);
        // Normalize ISO or other date strings to YYYY-MM-DD for MySQL DATE columns
        if (dd.includes('T')) dd = dd.split('T')[0];
        if (/^\d{4}-\d{2}-\d{2}$/.test(dd)) {
          updates.dob = dd;
        } else {
          const dt = new Date(body.dob);
          if (!isNaN(dt)) {
            updates.dob = dt.toISOString().slice(0, 10);
          }
        }
      }
      if (body.gender !== undefined) updates.gender = body.gender;
      if (body.nationality !== undefined) updates.nationality = body.nationality;
      if (body.religion !== undefined) updates.religion = body.religion;
      if (body.caste !== undefined) updates.caste = body.caste;
      
      // Family info
      if (body.father_name !== undefined) updates.father_name = body.father_name;
      if (body.father_occupation !== undefined) updates.father_occupation = body.father_occupation;
      if (body.father_phone !== undefined) updates.father_phone = body.father_phone;
      if (body.contact_person_name !== undefined) updates.contact_person_name = body.contact_person_name;
      if (body.designation !== undefined) updates.designation = body.designation;
      
      // Academic info
      if (body.degree_courses !== undefined) updates.degree_courses = body.degree_courses;
      if (body.university_id !== undefined) updates.university_id = body.university_id;
      if (body.course_id !== undefined) updates.course_id = body.course_id;
      if (body.course_id2 !== undefined) updates.course_id2 = body.course_id2;
      if (body.course_fees !== undefined) updates.course_fees = parseFloat(body.course_fees);
      if (body.period !== undefined) updates.period = body.period;
      if (body.cat_id !== undefined) updates.cat_id = body.cat_id;
      if (body.partner_id !== undefined) updates.partner_id = body.partner_id;
      
      // Education info
      if (body.ssc_year !== undefined) updates.ssc_year = body.ssc_year;
      if (body.ssc_percentage !== undefined) updates.ssc_percentage = body.ssc_percentage;
      if (body.ssc_institution !== undefined) updates.ssc_institution = body.ssc_institution;
      if (body.hssc_year !== undefined) updates.hssc_year = body.hssc_year;
      if (body.hssc_percentage !== undefined) updates.hssc_percentage = body.hssc_percentage;
      if (body.hssc_institution !== undefined) updates.hssc_institution = body.hssc_institution;
      if (body.grad_year !== undefined) updates.grad_year = body.grad_year;
      if (body.grad_percentage !== undefined) updates.grad_percentage = body.grad_percentage;
      if (body.grad_institution !== undefined) updates.grad_institution = body.grad_institution;
      if (body.pg_year !== undefined) updates.pg_year = body.pg_year;
      if (body.pg_percentage !== undefined) updates.pg_percentage = body.pg_percentage;
      if (body.pg_institution !== undefined) updates.pg_institution = body.pg_institution;
      
      // Other fields
      if (body.colg_id !== undefined) updates.colg_id = body.colg_id;
      if (body.colg_id2 !== undefined) updates.colg_id2 = body.colg_id2;
      if (body.approval !== undefined) updates.approval = body.approval;
      if (body.paid_status !== undefined) updates.paid_status = body.paid_status;
      if (body.gst_no !== undefined) updates.gst_no = body.gst_no;
      if (body.expert_rating !== undefined) updates.expert_rating = body.expert_rating;
      if (body.tokens !== undefined) updates.tokens = body.tokens;
      if (body.options !== undefined) updates.options = body.options;
      if (body.created_by !== undefined) updates.created_by = body.created_by;
      if (body.modified_by !== undefined) updates.modified_by = body.modified_by;
      if (body.created_time !== undefined) updates.created_time = body.created_time;
      if (body.url !== undefined) updates.url = body.url;
      
      // Handle roll_no and status change
      if (body.roll_no !== undefined) {
        updates.roll_no = body.roll_no;
        
        // If roll_no is being set from null/empty to a value, set status to Active
        if ((current.roll_no === null || current.roll_no === '') && 
            body.roll_no !== null && body.roll_no.trim() !== '') {
          updates.status = 'Active';
        }
      }
      
      // Only update status if explicitly provided or changed due to roll_no
      if (body.status !== undefined && !updates.status) {
        updates.status = body.status;
      }
      
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ msg: 'No valid fields to update' });
      }
      
      const setClause = Object.keys(updates).map((key) => `${key} = ?`).join(', ');
      const values = [...Object.values(updates), id];
      const sql = `UPDATE enroll SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
      
      db.query(sql, values, (err, result) => {
        if (err) {
          console.error('Update error:', err);
          return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
        }
        if (result.affectedRows === 0) {
          return res.status(404).json({ msg: 'Student not found' });
        }
        res.json({ msg: 'Student updated successfully' });
      });
    });
  });
  
  // PUT /api/enroll/:id/status - update status of an enroll record
  router.put('/enroll/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    // Convert numeric status to string if needed
    let statusValue = status;
    if (status === 1) statusValue = 'Active';
    else if (status === 0) statusValue = 'Blocked';
    else if (status === 2) statusValue = 'On Hold';
    
    if (!statusValue || !['Active', 'Blocked', 'On Hold'].includes(statusValue)) {
      return res.status(400).json({ msg: 'Invalid status' });
    }
    
    const sql = 'UPDATE enroll SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.query(sql, [statusValue, id], (err, result) => {
      if (err) {
        console.error('Update error:', err);
        return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: 'Student not found' });
      }
      res.json({ msg: 'Status updated successfully' });
    });
  });
  
  // PUT /api/enroll/:id/paid-status - update paid_status of an enroll record
  router.put('/enroll/:id/paid-status', (req, res) => {
    const { id } = req.params;
    const { paid_status } = req.body;
    
    // Validate paid_status
    if (!paid_status || !['pending', 'paid', 'failed'].includes(paid_status)) {
      return res.status(400).json({ msg: 'Invalid paid_status. Must be one of: pending, paid, failed' });
    }
    
    const sql = 'UPDATE enroll SET paid_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.query(sql, [paid_status, id], (err, result) => {
      if (err) {
        console.error('Update paid_status error:', err);
        return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: 'Student not found' });
      }
      res.json({ msg: 'Paid status updated successfully' });
    });
  });
  
  // GET /api/enroll/check-paid-status - check if user has paid enrollment
  router.get('/enroll/check-paid-status', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        console.error('JWT verification error:', err);
        return res.status(401).json({ error: 'Invalid token' });
      }
      // Get user email from token
      const userEmail = decoded.email;
      console.log('Checking paid status for email:', userEmail);
      
      // Check if user has any paid enrollment
      db.query(
        'SELECT COUNT(*) as count FROM enroll WHERE email = ? AND paid_status = ? AND status = "Active"',
        [userEmail, 'paid'],
        (error, results) => {
          if (error) {
            console.error('Error checking enrollment status:', error);
            return res.status(500).json({ error: 'Server error' });
          }
          const count = results[0].count;
          console.log('Paid enrollment count for', userEmail, ':', count);
          res.json({ hasPaidEnrollment: count > 0 });
        }
      );
    });
  });
  
  // GET /api/enroll/:id - get a specific enrollment record
  router.get('/enroll/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT * FROM enroll WHERE id = ?';
    db.query(sql, [id], (err, rows) => {
      if (err) {
        console.error('Fetch error:', err);
        return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
      }
      if (rows.length === 0) {
        return res.status(404).json({ msg: 'Student not found' });
      }
      res.json(rows[0]);
    });
  });
  
  // GET /api/profile - Get student profile data
  router.get('/profile', (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: Missing or invalid token format' });
      }
      
      const token = authHeader.split(' ')[1];
      
      jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
          console.error('JWT verification error:', err);
          return res.status(401).json({ error: 'Invalid token' });
        }
        
        if (!decoded.email) {
          return res.status(400).json({ error: 'Token does not contain email' });
        }
        
        const userEmail = decoded.email;
        console.log('Fetching profile for email:', userEmail);
        
        // First, let's check if the user exists in the enroll table
        const checkUserSql = 'SELECT * FROM enroll WHERE email = ?';
        
        db.query(checkUserSql, [userEmail], (error, results) => {
          if (error) {
            console.error('Error checking user existence:', error);
            return res.status(500).json({ error: 'Database error', details: error.message });
          }
          
          if (results.length === 0) {
            console.log('User not found in enroll table for email:', userEmail);
            return res.status(404).json({ error: 'Profile not found' });
          }
          
          console.log('User found, fetching profile data');
          
          // Try a simpler query first without the JOIN
          const simpleProfileSql = `
            SELECT 
              e.id,
              e.fname,
              e.lname,
              e.email,
              e.phone,
              e.address,
              e.city_id,
              e.state_id,
              e.country_id,
              e.pincode,
              e.dob,
              e.gender,
              e.nationality,
              e.religion,
              e.caste,
              e.father_name,
              e.father_occupation,
              e.father_phone,
              e.ssc_year,
              e.ssc_percentage,
              e.ssc_institution,
              e.hssc_year,
              e.hssc_percentage,
              e.hssc_institution,
              e.grad_year,
              e.grad_percentage,
              e.grad_institution,
              e.pg_year,
              e.pg_percentage,
              e.pg_institution,
              e.roll_no,
              e.university_id,
              e.course_id,
              e.course_completed
            FROM enroll e
            WHERE e.email = ?
          `;
          
          db.query(simpleProfileSql, [userEmail], (profileError, profileResults) => {
            if (profileError) {
              console.error('Error fetching profile data:', profileError);
              return res.status(500).json({ error: 'Error fetching profile data', details: profileError.message });
            }
            
            if (profileResults.length === 0) {
              console.log('Profile data not found for email:', userEmail);
              return res.status(404).json({ error: 'Profile not found' });
            }
            
            const profileData = profileResults[0];
            console.log('Profile data retrieved successfully');
            console.log("Fetched Profile Data", profileData)
            
            // Only try to get program details if course_id exists
            if (profileData.course_id) {
              console.log('Fetching program details for course_id:', profileData.course_id);
              
              // Check if programs table exists first
              db.query("SHOW TABLES LIKE 'programs'", (tableError, tableResults) => {
                if (tableError) {
                  console.error('Error checking if programs table exists:', tableError);
                  // Return the profile data without program details
                  return res.json(profileData);
                }
                
                if (tableResults.length === 0) {
                  console.log('Programs table does not exist');
                  // Return the profile data without program details
                  return res.json(profileData);
                }
                if (profileData.dob) {
                  const dob = new Date(profileData.dob);
                  // Convert UTC to local date (YYYY-MM-DD)
                  const localDob = new Date(dob.getTime() - dob.getTimezoneOffset() * 60000)
                    .toISOString()
                    .split('T')[0];
                  profileData.dob = localDob;
                }

                // Programs table exists, try to get program details
                const programSql = 'SELECT university_name, course_name, duration_value, duration_unit FROM programs WHERE id = ?';
                db.query(programSql, [profileData.course_id], (programError, programResults) => {
                  if (programError) {
                    console.error('Error fetching program data:', programError);
                    // Return the profile data without program details
                    return res.json(profileData);
                  } else if (programResults.length > 0) {
                    console.log('Program details found');
                    profileData.program_name = programResults[0].course_name;
                    profileData.university_name = programResults[0].university_name;
                    profileData.duration_value = programResults[0].duration_value;
                    profileData.duration_unit = programResults[0].duration_unit;
                  } else {
                    console.log('No program details found for course_id:', profileData.course_id);
                  }
                  
                  res.json(profileData);
                });
              });
            } else {
              console.log('No course_id in profile data');
              res.json(profileData);
            }
          });
        });
      });
    } catch (err) {
      console.error('Unexpected error in profile endpoint:', err);
      return res.status(500).json({ error: 'Internal server error', details: err.message });
    }
  });
  
  // GET /api/verify-token - Verify JWT token
  router.get('/verify-token', (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: Missing or invalid token format' });
      }
      
      const token = authHeader.split(' ')[1];
      
      jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
          console.error('JWT verification error:', err);
          return res.status(401).json({ error: 'Invalid token' });
        }
        
        res.json({ 
          success: true, 
          message: 'Token is valid',
          user: {
            email: decoded.email,
            id: decoded.id
          }
        });
      });
    } catch (err) {
      console.error('Unexpected error in token verification:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.get("/check-duplicate-phone/:phone/:userId", (req, res) => {
  const { phone, userId } = req.params;
  const sql = "SELECT id FROM enroll WHERE phone = ? AND id != ?";
  const params = [phone, userId];

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("Error checking phone:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ exists: results.length > 0 });
  });
});

router.get("/check-duplicate-roll/:rollNo/:userId", (req, res) => {
  const { rollNo, userId } = req.params;
  const sql = "SELECT id FROM enroll WHERE roll_no = ? AND id != ?";
  const params = [rollNo, userId];

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("Error checking roll number:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ exists: results.length > 0 });
  });
});

  return router;
};