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
  
  // Helper to save an uploaded file (express-fileupload)
  const saveUpload = async (req, fieldName, prefix) => {
    if (!req.files || !req.files[fieldName]) return null;
    const file = req.files[fieldName];
    const safeOrig = file.name.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const filename = `${prefix}_${fieldName}_${Date.now()}_${safeOrig}`;
    const dest = path.join(uploadsDir, filename);
    await file.mv(dest);
    return filename;
  };
  
  // POST /api/students/enroll
  router.post('/students/enroll', async (req, res) => {
    try {
      const b = req.body || {};
      
      // Normalize field names to handle both camelCase and snake_case
      const normalizedBody = {};
      for (const key in b) {
        // Convert snake_case to camelCase for keys in our map
        const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
        normalizedBody[camelKey] = b[key];
      }
      
      // Use normalized body for all operations
      const body = normalizedBody;
      
      // Minimal validation
      const required = ['Fname', 'Lname', 'Phone', 'EmailId', 'Address', 'Pincode', 'SscYear', 'SscPercentage', 'SscInstitution'];
      for (const key of required) {
        if (!body[key] || String(body[key]).trim() === '') {
          return res.status(400).json({ msg: `${key} is required` });
        }
      }
      
      // Set default status to "On Hold" if not provided
      if (!body.Status || String(body.Status).trim() === '') {
        body.Status = "On Hold";
      }
      
      // Save files if present
      const prefix = (body.EmailId || 'student').replace(/[^a-zA-Z0-9_.-]/g, '_');
      const savedFiles = {};
      const fileFields = [
        'Photo', 'Photo2', 'Photo3', 'AadharCard', 'AadharCard2',
        'SscMarksheet', 'SscLeaving', 'HsscMarksheet', 'HsscLeaving',
        'GradMarksheet', 'GradLeaving', 'PgMarksheet', 'PgLeaving',
      ];
      for (const f of fileFields) {
        savedFiles[f] = await saveUpload(req, f, prefix);
      }
      
      // Prepare DB values
      const username = `${(body.Fname || '').trim()} ${(body.Lname || '').trim()}`.trim() || (body.EmailId || '').trim();
      const email = (body.EmailId || '').trim();
      const mobile_number = (body.Phone || '').trim();
      
      // Hash password if provided, else generate one
      const rawPassword = body.Password && String(body.Password) ? String(body.Password) : Math.random().toString(36).slice(2, 10);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(rawPassword, salt);
      
      // Map of body fields to DB columns
      const map = {
        RollNo: 'roll_no', // Replaced CustomerId with RollNo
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
        PaidStatus: 'paid_status',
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
        'photo', 'photo2', 'photo3', 'aadhar_card', 'aadhar_card2',
        'ssc_marksheet', 'ssc_leaving', 'hssc_marksheet', 'hssc_leaving',
        'grad_marksheet', 'grad_leaving', 'pg_marksheet', 'pg_leaving',
      ];
      
      // Helpers to normalize field values before insert
      const normalizeDate = (v) => {
        if (v == null) return null;
        const s = String(v).trim();
        if (!s) return null; // empty -> NULL
        // Accept YYYY-MM-DD directly
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
        // If ISO with time, keep date part
        if (s.includes('T')) return s.split('T')[0];
        // Try to parse other formats
        const d = new Date(s);
        if (!isNaN(d)) return d.toISOString().slice(0, 10);
        return null; // fallback to NULL if unparsable
      };
      
      const normalizeValue = (col, raw) => {
        if (raw === undefined || raw === null) return null;
        let s = String(raw).trim();
        if (s === '') return null; // empty -> NULL
        if (col === 'dob') return normalizeDate(s);
        if (col === 'course_fees') {
          const n = parseFloat(s);
          return isNaN(n) ? null : n;
        }
        return s;
      };
      
      const values = [
        username,
        email,
        hashedPassword,
        mobile_number,
        // Map body keys to DB columns with normalization
        ...Object.entries(map).map(([bodyKey, colName]) => normalizeValue(colName, body[bodyKey])),
        savedFiles.Photo || null,
        savedFiles.Photo2 || null,
        savedFiles.Photo3 || null,
        savedFiles.AadharCard || null,
        savedFiles.AadharCard2 || null,
        savedFiles.SscMarksheet || null,
        savedFiles.SscLeaving || null,
        savedFiles.HsscMarksheet || null,
        savedFiles.HsscLeaving || null,
        savedFiles.GradMarksheet || null,
        savedFiles.GradLeaving || null,
        savedFiles.PgMarksheet || null,
        savedFiles.PgLeaving || null,
      ];
      
      const placeholders = columns.map(() => '?').join(', ');
      const sql = `INSERT INTO enroll (${columns.join(', ')}) VALUES (${placeholders})`;
      
      db.query(sql, values, (err, result) => {
        if (err) {
          console.error('Enroll insert error:', err);
          return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
        }
        
        // Set initial paid_status to 'pending' if not provided
        const paidStatus = body.PaidStatus || 'pending';
        db.query('UPDATE enroll SET paid_status = ? WHERE id = ?', [paidStatus, result.insertId], (updateErr) => {
          if (updateErr) {
            console.error('Failed to set initial paid_status:', updateErr);
            // Continue even if this update fails
          }
        });
        
        res.status(201).json({ msg: 'Enrollment successful', id: result.insertId });
      });
    } catch (e) {
      console.error('Enroll error:', e);
      res.status(500).json({ msg: 'Server error' });
    }
  });
  
  // GET /api/enroll - list all enroll records
  router.get('/enroll', (req, res) => {
    const sql = 'SELECT * FROM enroll ORDER BY id ASC';
    db.query(sql, (err, rows) => {
      if (err) {
        console.error('Fetch error:', err);
        return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
      }
      res.json(rows);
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
        'SELECT COUNT(*) as count FROM enroll WHERE email = ? AND paid_status = ?',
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
  
  return router;
};