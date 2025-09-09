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

      // Minimal validation
      const required = ['Fname', 'Lname', 'Phone', 'EmailId', 'Address', 'Pincode', 'SscYear', 'SscPercentage', 'SscInstitution'];
      for (const key of required) {
        if (!b[key] || String(b[key]).trim() === '') {
          return res.status(400).json({ msg: `${key} is required` });
        }
      }

      // Save files if present
      const prefix = (b.EmailId || 'student').replace(/[^a-zA-Z0-9_.-]/g, '_');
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
      const username = `${(b.Fname || '').trim()} ${(b.Lname || '').trim()}`.trim() || (b.EmailId || '').trim();
      const email = (b.EmailId || '').trim();
      const mobile_number = (b.Phone || '').trim();

      // Hash password if provided, else generate one
      const rawPassword = b.Password && String(b.Password) ? String(b.Password) : Math.random().toString(36).slice(2, 10);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(rawPassword, salt);

      // Map of body fields to DB columns
      const map = {
        CustomerId: 'customer_id',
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
        ...Object.entries(map).map(([bodyKey, colName]) => normalizeValue(colName, b[bodyKey])),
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
    const {
      fname, lname, phone, phone2, email, address, pincode, dob, gender,
      father_name, father_phone, degree_courses, university_id, course_id,
      course_fees, period, customer_id, colg_id, country_id, state_id, city_id, mname
    } = req.body;

    const updates = {};
    if (fname) updates.fname = fname;
    if (lname) updates.lname = lname;
    if (phone) updates.phone = phone;
    if (phone2) updates.phone2 = phone2;
    if (email) updates.email = email;
    if (address) updates.address = address;
    if (pincode) updates.pincode = pincode;
    if (dob) {
      let dd = String(dob);
      // Normalize ISO or other date strings to YYYY-MM-DD for MySQL DATE columns
      if (dd.includes('T')) dd = dd.split('T')[0];
      if (/^\d{4}-\d{2}-\d{2}$/.test(dd)) {
        updates.dob = dd;
      } else {
        const dt = new Date(dob);
        if (!isNaN(dt)) {
          updates.dob = dt.toISOString().slice(0, 10);
        }
      }
    }
    if (gender) updates.gender = gender;
    if (father_name) updates.father_name = father_name;
    if (father_phone) updates.father_phone = father_phone;
    if (degree_courses) updates.degree_courses = degree_courses;
    if (university_id) updates.university_id = university_id;
    if (course_id) updates.course_id = course_id;
    if (course_fees) updates.course_fees = parseFloat(course_fees);
    if (period) updates.period = period;
    if (customer_id) updates.customer_id = customer_id;
    if (colg_id) updates.colg_id = colg_id;
    if (country_id) updates.country_id = country_id;
    if (state_id) updates.state_id = state_id;
    if (city_id) updates.city_id = city_id;
    if (mname) updates.mname = mname;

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


  return router;
};