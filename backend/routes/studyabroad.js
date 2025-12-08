const express = require('express');
const router = express.Router();
const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

module.exports = (db) => {
  // Fetch all study abroad programs with filters (only active ones)
  router.get('/study-abroad', (req, res) => {
    const { university_name, course, specialization, mode_of_program, schedule_type, duration_unit, price_period, eligibility, language, deadline, program_id, email, id, page = 1, limit = 10 } = req.query;
    
    let query = 'SELECT * FROM study_abroad';
    const params = [];
    let conditions = [];
    conditions.push('status = "Active"');
    
    // Add filters
    if (university_name) {
      conditions.push('university_name LIKE ?');
      params.push(`%${university_name}%`);
    }
    if (course) {
      conditions.push('course = ?');
      params.push(course);
    }
    if (specialization) {
      conditions.push('specialization LIKE ?');
      params.push(`%${specialization}%`);
    }
    if (mode_of_program) {
      conditions.push('mode_of_program = ?');
      params.push(mode_of_program);
    }
    if (schedule_type) {
      conditions.push('schedule_type = ?');
      params.push(schedule_type);
    }
    if (duration_unit) {
      conditions.push('duration_unit = ?');
      params.push(duration_unit);
    }
    if (price_period) {
      conditions.push('price_period = ?');
      params.push(price_period);
    }
    if (eligibility) {
      conditions.push('eligibility LIKE ?');
      params.push(`%${eligibility}%`);
    }
    if (language) {
      conditions.push('language = ?');
      params.push(language);
    }
    if (deadline) {
      conditions.push('deadline = ?');
      params.push(deadline);
    }
    if (program_id) {
      conditions.push('program_id = ?');
      params.push(program_id);
    }
    if (email) {
      conditions.push('email LIKE ?');
      params.push(`%${email}%`);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      
      // Get total count for pagination
      let countQuery = 'SELECT COUNT(*) as total FROM study_abroad';
      if (conditions.length > 0) {
        countQuery += ' WHERE ' + conditions.join(' AND ');
      }
      
      db.query(countQuery, params.slice(0, -2), (err, countResult) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        
        const total = countResult[0].total;
        const programs = results.map(program => ({
          ...program,
          course_image: program.course_image ? `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
          university_logo: program.university_logo ? `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null,
        }));
        
        res.json({
          programs,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: parseInt(limit)
          }
        });
      });
    });
  });

  router.get('/admin/study-abroad-universities', (req, res) => {
  const { page = 1, limit = 10, search } = req.query;
  const offset = (page - 1) * limit;
  
  let query = `
    SELECT 
      program_id,
      university_name,
      COUNT(*) as program_count,
      SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active_count,
      SUM(CASE WHEN status = 'On Hold' THEN 1 ELSE 0 END) as on_hold_count,
      MAX(email) as email,
      MAX(contact_no) as contact_no,
      MAX(whatsapp_no) as whatsapp_no,
      MAX(university_logo) as university_logo
    FROM study_abroad 
    WHERE program_id IS NOT NULL
  `;
  
  const params = [];
  
  if (search) {
    query += ' AND (university_name LIKE ? OR program_id LIKE ? OR email LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  
  query += ' GROUP BY program_id, university_name ORDER BY university_name LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));
  
  db.query(query, params, (err, results) => {
    if (err) {
      console.error('Error fetching universities:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    
    // Convert the university_logo to base64 for each university
    const universitiesWithLogos = results.map(university => {
      if (university.university_logo) {
        university.university_logo = `data:image/jpeg;base64,${university.university_logo.toString('base64')}`;
      }
      return university;
    });
    
    // Get total count
    let countQuery = `
      SELECT COUNT(DISTINCT program_id) as total 
      FROM study_abroad 
      WHERE program_id IS NOT NULL
    `;
    const countParams = [];
    
    if (search) {
      countQuery += ' AND (university_name LIKE ? OR program_id LIKE ? OR email LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    db.query(countQuery, countParams, (err, countResult) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      
      const total = countResult[0].total;
      
      res.json({
        universities: universitiesWithLogos, // Use the modified array with base64 logos
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      });
    });
  });
});

  // Fetch all study abroad programs for admin (includes all statuses) with pagination
  router.get('/admin/study-abroad', (req, res) => {
    const { university_name, course, specialization, mode_of_program, schedule_type, duration_unit, price_period, eligibility, language, deadline, program_id, email, page = 1, limit = 10 } = req.query;
    
    let query = 'SELECT * FROM study_abroad';
    const params = [];
    let conditions = [];
    
    // Add filters
    if (university_name) {
      conditions.push('university_name LIKE ?');
      params.push(`%${university_name}%`);
    }
    if (course) {
      conditions.push('course = ?');
      params.push(course);
    }
    if (specialization) {
      conditions.push('specialization LIKE ?');
      params.push(`%${specialization}%`);
    }
    if (mode_of_program) {
      conditions.push('mode_of_program = ?');
      params.push(mode_of_program);
    }
    if (schedule_type) {
      conditions.push('schedule_type = ?');
      params.push(schedule_type);
    }
    if (duration_unit) {
      conditions.push('duration_unit = ?');
      params.push(duration_unit);
    }
    if (price_period) {
      conditions.push('price_period = ?');
      params.push(price_period);
    }
    if (eligibility) {
      conditions.push('eligibility LIKE ?');
      params.push(`%${eligibility}%`);
    }
    if (language) {
      conditions.push('language = ?');
      params.push(language);
    }
    if (deadline) {
      conditions.push('deadline = ?');
      params.push(deadline);
    }
    if (program_id) {
      conditions.push('program_id = ?');
      params.push(program_id);
    }
    if (email) {
      conditions.push('email LIKE ?');
      params.push(`%${email}%`);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      
      // Get total count for pagination
      let countQuery = 'SELECT COUNT(*) as total FROM study_abroad';
      if (conditions.length > 0) {
        countQuery += ' WHERE ' + conditions.join(' AND ');
      }
      
      db.query(countQuery, params.slice(0, -2), (err, countResult) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        
        const total = countResult[0].total;
        const programs = results.map(program => ({
          ...program,
          course_image: program.course_image ? `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
          university_logo: program.university_logo ? `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null,
        }));
        
        res.json({
          programs,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: parseInt(limit)
          }
        });
      });
    });
  });

  // Fetch unique university names (only active programs)
  router.get('/study-abroad/university-names', (req, res) => {
    const { course, specialization } = req.query;
    let query = 'SELECT DISTINCT university_name FROM study_abroad WHERE status = "Active"';
    const params = [];
    
    if (course) {
      query += ' AND course = ?';
      params.push(course);
    }
    
    if (specialization) {
      query += ' AND specialization = ?';
      params.push(specialization);
    }
    
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.university_name));
    });
  });

  // Fetch unique courses (only active programs)
  router.get('/study-abroad/courses', (req, res) => {
    const { university, specialization } = req.query;
    let query = 'SELECT DISTINCT course FROM study_abroad WHERE status = "Active"';
    const params = [];
    
    if (university) {
      query += ' AND university_name = ?';
      params.push(university);
    }
    
    if (specialization) {
      query += ' AND specialization = ?';
      params.push(specialization);
    }
    
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.course));
    });
  });

  // Fetch unique specializations (only active programs)
  router.get('/study-abroad/specializations', (req, res) => {
    const { university, course } = req.query;
    let query = 'SELECT DISTINCT specialization FROM study_abroad WHERE status = "Active" AND specialization IS NOT NULL';
    const params = [];
    
    if (university) {
      query += ' AND university_name = ?';
      params.push(university);
    }
    
    if (course) {
      query += ' AND course = ?';
      params.push(course);
    }
    
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.specialization));
    });
  });


router.post('/study-abroad', (req, res) => {
  try {
    // Destructure the JSON payload from req.body
    const {
      university_name, course, course_name, program_id, specialization, contact_no, whatsapp_no, email,
      duration_value, duration_unit, schedule_type, mode_of_program, price_amount,
      price_period, currency, eligibility, language, deadline, description, status,
      course_image, university_logo // These are now Base64 strings
    } = req.body;

    // --- Image Handling (from Base64 strings) ---
    let course_image_buffer = null;
    let university_logo_buffer = null;

    if (course_image) {
      const m = /^data:.*;base64,(.*)$/.exec(course_image);
      if (m && m[1]) {
        course_image_buffer = Buffer.from(m[1], 'base64');
      }
    }

    if (university_logo) {
      const m = /^data:.*;base64,(.*)$/.exec(university_logo);
      if (m && m[1]) {
        university_logo_buffer = Buffer.from(m[1], 'base64');
      }
    }
    
    // --- The rest of your server logic can remain the same ---
    // (Validation, checking for duplicates, DB insertion)
    
    if (!university_name || !course || !course_name || !contact_no || !whatsapp_no || !duration_value || !price_amount) {
      return res.status(400).json({ msg: 'Missing required fields. Please ensure all fields are filled.' });
    }

    const checkDuplicateQuery = `
      SELECT id FROM study_abroad 
      WHERE university_name = ? AND course = ? AND (specialization = ? OR (specialization IS NULL AND ? IS NULL))
    `;
    db.query(checkDuplicateQuery, [university_name, course, specialization || null, specialization || null], (err, results) => {
      if (err) {
        console.error('Error checking for duplicate program:', err);
        return res.status(500).json({ msg: 'Server error while validating program uniqueness.' });
      }

      if (results && results.length > 0) {
        return res.status(409).json({
          msg: `A program with this University, Course, and Specialization already exists.`,
          field: 'duplicate_program'
        });
      }

      createNewProgram();
    });

    function createNewProgram() {
      const query = `
        INSERT INTO study_abroad (
          university_name, course, course_name, program_id, specialization, contact_no, whatsapp_no, email,
          course_image, university_logo, duration_value, duration_unit, schedule_type, mode_of_program,
          price_amount, price_period, currency, eligibility, language, deadline, description, status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const params = [
        university_name, course, course_name, program_id || null, specialization || null,
        contact_no, whatsapp_no, email || null,
        course_image_buffer, university_logo_buffer,
        parseInt(duration_value), duration_unit, schedule_type, mode_of_program,
        parseFloat(price_amount), price_period, currency,
        eligibility || null, language || null, deadline || null, description || null, status
      ];

      db.query(query, params, (err, result) => {
        if (err) {
          console.error('Insert study abroad program error:', err);
          return res.status(500).json({ msg: 'Database error: Could not save program.', detail: err.sqlMessage });
        }
        const insertedId = result.insertId;
        db.query('SELECT * FROM study_abroad WHERE id = ?', [insertedId], (err, results) => {
          if (err) {
            console.error('Fetch inserted study abroad program error:', err);
            return res.status(500).json({ msg: 'Server error fetching new program' });
          }
          const program = results[0];
          const programWithImages = {
            ...program,
            course_image: program.course_image ? `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
            university_logo: program.university_logo ? `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null,
          };
          res.status(201).json(programWithImages);
        });
      });
    }

  } catch (e) {
    console.error('Unexpected error in POST /study-abroad:', e);
    res.status(500).json({ msg: 'An unexpected server error occurred.', detail: e.message });
  }
});
  // Upload new college (university)
  router.post('/study-abroad/college', upload.single('university_logo'), (req, res) => {
    try {
      const {
        university_name, program_id, contact_no, whatsapp_no, email, status = 'Active'
      } = req.body;

      // Accept file from multipart (req.file) OR base64 string from JSON payload (req.body.university_logo)
      let university_logo_buffer = null;
      if (req.file && req.file.buffer) {
        university_logo_buffer = req.file.buffer;
      } else if (req.body && req.body.university_logo) {
        // Payload may contain a Data URL or raw base64. Normalize and convert to Buffer.
        let base64 = req.body.university_logo;
        const match = /^data:.*;base64,(.*)$/.exec(base64);
        if (match && match[1]) base64 = match[1];
        try {
          university_logo_buffer = Buffer.from(base64, 'base64');
        } catch (e) {
          console.error('Invalid base64 university_logo:', e);
          return res.status(400).json({ msg: 'Invalid university_logo base64' });
        }
      }

      if (!university_name || !program_id || !contact_no || !whatsapp_no) {
        return res.status(400).json({ msg: 'Missing required fields' });
      }

      // 1) Check program_id uniqueness
      db.query('SELECT id, course, university_name FROM study_abroad WHERE program_id = ?', [program_id], (err, rows) => {
        if (err) {
          console.error('Error checking existing program_id:', err);
          return res.status(500).json({ msg: 'Server error while validating Program ID' });
        }

        if (rows && rows.length > 0) {
          return res.status(409).json({ msg: `Program ID "${program_id}" already exists`, field: 'program_id', existing: rows });
        }

        // 2) Check contact / whatsapp / email duplicates
        const conflictQuery = `
          SELECT id, university_name, course_name, contact_no, whatsapp_no, email
          FROM study_abroad
          WHERE contact_no = ? OR whatsapp_no = ? OR (email IS NOT NULL AND email = ?)
        `;
        db.query(conflictQuery, [contact_no, whatsapp_no, email || ''], (err2, conflicts) => {
          if (err2) {
            console.error('Error checking contact/whatsapp/email duplicates:', err2);
            return res.status(500).json({ msg: 'Server error while validating contact details' });
          }

          if (conflicts && conflicts.length > 0) {
            // Determine which fields conflict and return descriptive message
            const fields = [];
            conflicts.forEach(c => {
              if (c.contact_no === contact_no) fields.push('contact_no');
              if (c.whatsapp_no === whatsapp_no) fields.push('whatsapp_no');
              if (email && c.email === email) fields.push('email');
            });
            const uniqueFields = Array.from(new Set(fields));
            return res.status(409).json({ msg: 'Duplicate field(s) detected', fields: uniqueFields, existing: conflicts });
          }

          // Insert after uniqueness checks passed
          // Provide defaults for required program columns so INSERT doesn't fail when table enforces NOT NULL
          const query = `
            INSERT INTO study_abroad (
              university_name, program_id, contact_no, whatsapp_no, email, university_logo, status,
              course, course_name, specialization, duration_value, duration_unit,
              schedule_type, mode_of_program, price_amount, price_period, currency,
              eligibility, language, deadline, description
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `;
          const params = [
            university_name, program_id, contact_no, whatsapp_no, email || null,
            university_logo_buffer, status,
            '', '',        // course, course_name (empty placeholders)
            null,          // specialization
            0, 'months',   // duration_value, duration_unit - default 0 months
            'weekdays', 'offline', // schedule_type, mode_of_program
            0, 'per_year', 'INR', // price_amount, price_period, currency defaults
            null, 'ENGLISH', null, '' // eligibility, language, deadline, description
          ];

          db.query(query, params, (err3, result) => {
            if (err3) {
              console.error('Insert college error:', err3);
              return res.status(500).json({ msg: 'Server error inserting college', detail: err3.sqlMessage || err3.message });
            }
            const insertedId = result.insertId;
            db.query('SELECT * FROM study_abroad WHERE id = ?', [insertedId], (err4, results) => {
              if (err4) {
                console.error('Fetch inserted college error:', err4);
                return res.status(500).json({ msg: 'Server error fetching inserted college', detail: err4.sqlMessage || err4.message });
              }
              const college = results[0];
              const collegeWithImage = {
                ...college,
                university_logo: college.university_logo ? `data:image/jpeg;base64,${college.university_logo.toString('base64')}` : null,
              };
              res.status(201).json(collegeWithImage);
            });
          });
        });
      });

    } catch (e) {
      console.error('Unexpected error in POST /study-abroad/college:', e);
      res.status(500).json({ msg: 'Server error' });
    }
  });

    // Hold/unhold all programs for a specific university
  router.put('/study-abroad/university/:program_id/hold', (req, res) => {
    const { program_id } = req.params;
    const { status } = req.body;
    
    if (!status || !['Active', 'On Hold'].includes(status)) {
      return res.status(400).json({ msg: 'Invalid status. Must be "Active" or "On Hold"' });
    }
    
    if (!program_id) {
      return res.status(400).json({ msg: 'Program ID is required' });
    }
    
    const sql = 'UPDATE study_abroad SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE program_id = ?';
    
    db.query(sql, [status, program_id], (err, result) => {
      if (err) {
        console.error('Error updating university programs:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: 'No programs found for this university' });
      }
      res.json({ 
        msg: `Successfully updated ${result.affectedRows} programs to ${status}`,
        updated_count: result.affectedRows,
        status: status 
      });
    });
  });

 

// Update existing study abroad program
router.put('/study-abroad/:id', upload.fields([{ name: 'course_image' }, { name: 'university_logo' }]), (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    let course_image_buffer = null;
    let university_logo_buffer = null;
    
    // Handle file uploads from multer
    if (req.files) {
      if (req.files.course_image && req.files.course_image[0]) course_image_buffer = req.files.course_image[0].buffer;
      if (req.files.university_logo && req.files.university_logo[0]) university_logo_buffer = req.files.university_logo[0].buffer;
    }
    
    // Support base64 strings in body as a fallback
    if (!course_image_buffer && fields.course_image) {
      const match = /^data:.*;base64,(.*)$/.exec(fields.course_image);
      if (match && match[1]) {
        try { course_image_buffer = Buffer.from(match[1], 'base64'); } catch(e) { console.error("Invalid base64 for course_image", e); }
      }
    }
    if (!university_logo_buffer && fields.university_logo) {
      const match = /^data:.*;base64,(.*)$/.exec(fields.university_logo);
      if (match && match[1]) {
        try { university_logo_buffer = Buffer.from(match[1], 'base64'); } catch(e) { console.error("Invalid base64 for university_logo", e); }
      }
    }

    const allowed = new Set([
      'university_name','course','course_name','program_id','specialization','contact_no','whatsapp_no','email',
      'duration_value','duration_unit','schedule_type','mode_of_program','price_amount','price_period','currency',
      'eligibility','language','deadline','description','status'
    ]);

    let setClauses = [];
    let params = [];

    for (const key in fields) {
      if (!allowed.has(key)) continue;
      setClauses.push(`${key} = ?`);
      params.push(fields[key]);
    }

    // *** KEY CHANGE IS HERE ***
    // Only update the image column if a new image buffer is present.
    // If no new image is provided, we DO NOT touch the column, preserving the existing value.
    if (course_image_buffer) {
      setClauses.push('course_image = ?');
      params.push(course_image_buffer);
    }
    
    if (university_logo_buffer) {
      setClauses.push('university_logo = ?');
      params.push(university_logo_buffer);
    }
    // *** END OF KEY CHANGE ***

    if (setClauses.length === 0) {
      return res.status(400).json({ msg: 'No fields to update' });
    }

    const query = `
      UPDATE study_abroad 
      SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    params.push(id);

    db.query(query, params, (err) => {
      if (err) {
        console.error('Update study abroad program error:', err);
        return res.status(500).json({ msg: 'Server error', detail: err.sqlMessage });
      }
      
      // Fetch and return the updated record to confirm changes
      db.query('SELECT * FROM study_abroad WHERE id = ?', [id], (err, results) => {
        if (err) {
          console.error('Fetch updated study abroad program error:', err);
          return res.status(500).json({ msg: 'Server error fetching updated record' });
        }
        if (results.length === 0) return res.status(404).json({ msg: 'Program not found' });
        
        const program = results[0];
        const programWithImages = {
          ...program,
          course_image: program.course_image ? `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
          university_logo: program.university_logo ? `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null,
        };
        res.json(programWithImages);
      });
    });
  } catch (e) {
    console.error('Unexpected error in PUT /study-abroad/:id:', e);
    res.status(500).json({ msg: 'Server error' });
  }
});

  // Delete study abroad program
  router.delete('/study-abroad/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM study_abroad WHERE id = ?', [id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Program not found' });
      res.json({ msg: 'Program deleted successfully' });
    });
  });

  // Update study abroad program status
router.put('/study-abroad/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status || !['Active', 'On Hold'].includes(status)) {
      return res.status(400).json({ msg: 'Invalid status' });
    }
    
    const sql = 'UPDATE study_abroad SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.query(sql, [status, id], (err, result) => {
      if (err) {
        console.error('Error updating study abroad program status:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: 'Program not found' });
      }
      res.json({ msg: 'Status updated successfully' });
    });
  });

  // Fetch distinct active universities
  router.get('/universities', (req, res) => {
    const query = `
      SELECT DISTINCT program_id 
      FROM study_abroad
      WHERE status = "Active" AND program_id IS NOT NULL
      ORDER BY program_id
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error('Error fetching universities:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(results);
    });
  });

  // Fetch distinct courses for a university
  router.get('/admin/study-abroad-courses', (req, res) => {
    const { program_id } = req.query;
    if (!program_id) {
      return res.status(400).json({ msg: 'Program ID is required' });
    }
    
    const query = 'SELECT DISTINCT course FROM study_abroad WHERE program_id = ? AND course IS NOT NULL';
    db.query(query, [program_id], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.course));
    });
  });

  // Fetch distinct specializations for a university
  router.get('/admin/study-abroad-specializations', (req, res) => {
    const { program_id } = req.query;
    if (!program_id) {
      return res.status(400).json({ msg: 'Program ID is required' });
    }
    
    const query = 'SELECT DISTINCT specialization FROM study_abroad WHERE program_id = ? AND specialization IS NOT NULL';
    db.query(query, [program_id], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.specialization));
    });
  });

  // Check for duplicate contact number
  router.get('/study-abroad/check-contact', (req, res) => {
    const { contact_no, exclude_id } = req.query;
    
    if (!contact_no) {
      return res.status(400).json({ msg: 'Contact number is required' });
    }

    let query = 'SELECT id, university_name, course_name FROM study_abroad WHERE contact_no = ?';
    const params = [contact_no];

    if (exclude_id) {
      query += ' AND id != ?';
      params.push(exclude_id);
    }

    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json({ exists: results.length > 0, programs: results });
    });
  });

  // Check for duplicate WhatsApp number
  router.get('/study-abroad/check-whatsapp', (req, res) => {
    const { whatsapp_no, exclude_id } = req.query;
    
    if (!whatsapp_no) {
      return res.status(400).json({ msg: 'WhatsApp number is required' });
    }

    let query = 'SELECT id, university_name, course_name FROM study_abroad WHERE whatsapp_no = ?';
    const params = [whatsapp_no];

    if (exclude_id) {
      query += ' AND id != ?';
      params.push(exclude_id);
    }

    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json({ exists: results.length > 0, programs: results });
    });
  });

  // Add this to your backend routes (after the POST /study-abroad/college route)

// Update college (university) by program_id
router.put('/study-abroad/college/:program_id', (req, res) => {
  try {
    const { program_id } = req.params;
    const {
      university_name, contact_no, whatsapp_no, email, status = 'Active'
    } = req.body;

    // Accept file from multipart (req.file) OR base64 string from JSON payload (req.body.university_logo)
    let university_logo_buffer = null;
    if (req.file && req.file.buffer) {
      university_logo_buffer = req.file.buffer;
    } else if (req.body && req.body.university_logo) {
      // Payload may contain a Data URL or raw base64. Normalize and convert to Buffer.
      let base64 = req.body.university_logo;
      const match = /^data:.*;base64,(.*)$/.exec(base64);
      if (match && match[1]) base64 = match[1];
      try {
        university_logo_buffer = Buffer.from(base64, 'base64');
      } catch (e) {
        console.error('Invalid base64 university_logo:', e);
        return res.status(400).json({ msg: 'Invalid university_logo base64' });
      }
    }

    if (!university_name || !contact_no || !whatsapp_no) {
      return res.status(400).json({ msg: 'Missing required fields' });
    }

    // Check if university with this program_id exists
    db.query('SELECT id FROM study_abroad WHERE program_id = ?', [program_id], (err, rows) => {
      if (err) {
        console.error('Error checking existing program_id:', err);
        return res.status(500).json({ msg: 'Server error while validating Program ID' });
      }

      if (!rows || rows.length === 0) {
        return res.status(404).json({ msg: `Program ID "${program_id}" not found` });
      }

      // Check for duplicates with other records (excluding current one)
      const conflictQuery = `
        SELECT id, university_name, course_name, contact_no, whatsapp_no, email
        FROM study_abroad
        WHERE (contact_no = ? OR whatsapp_no = ? OR (email IS NOT NULL AND email = ?))
        AND program_id != ?
      `;
      db.query(conflictQuery, [contact_no, whatsapp_no, email || '', program_id], (err2, conflicts) => {
        if (err2) {
          console.error('Error checking contact/whatsapp/email duplicates:', err2);
          return res.status(500).json({ msg: 'Server error while validating contact details' });
        }

        if (conflicts && conflicts.length > 0) {
          // Determine which fields conflict and return descriptive message
          const fields = [];
          conflicts.forEach(c => {
            if (c.contact_no === contact_no) fields.push('contact_no');
            if (c.whatsapp_no === whatsapp_no) fields.push('whatsapp_no');
            if (email && c.email === email) fields.push('email');
          });
          const uniqueFields = Array.from(new Set(fields));
          return res.status(409).json({ msg: 'Duplicate field(s) detected', fields: uniqueFields, existing: conflicts });
        }

        // Update university record AND all associated programs with the same program_id
        const updateQuery = `
          UPDATE study_abroad
          SET 
            university_name = ?, 
            contact_no = ?, 
            whatsapp_no = ?, 
            email = ?, 
            status = ?, 
            updated_at = CURRENT_TIMESTAMP
            ${university_logo_buffer ? ', university_logo = ?' : ''}
          WHERE program_id = ?
        `;
        
        const params = [university_name, contact_no, whatsapp_no, email || null, status];
        if (university_logo_buffer) params.push(university_logo_buffer);
        params.push(program_id);

        db.query(updateQuery, params, (err3, result) => {
          if (err3) {
            console.error('Update college error:', err3);
            return res.status(500).json({ msg: 'Server error updating college', detail: err3.sqlMessage || err3.message });
          }
          
          if (result.affectedRows === 0) {
            return res.status(404).json({ msg: 'No records updated' });
          }
          
          // Fetch and return the updated university record
          db.query('SELECT * FROM study_abroad WHERE program_id = ? LIMIT 1', [program_id], (err4, results) => {
            if (err4) {
              console.error('Fetch updated college error:', err4);
              return res.status(500).json({ msg: 'Server error fetching updated college', detail: err4.sqlMessage || err4.message });
            }
            
            if (!results || results.length === 0) {
              return res.status(404).json({ msg: 'Updated college not found' });
            }
            
            const college = results[0];
            const collegeWithImage = {
              ...college,
              university_logo: college.university_logo ? `data:image/jpeg;base64,${college.university_logo.toString('base64')}` : null,
            };
            
            // Include the count of updated records in the response
            res.status(200).json({
              ...collegeWithImage,
              updated_count: result.affectedRows
            });
          });
        });
      });
    });

  } catch (e) {
    console.error('Unexpected error in PUT /study-abroad/college/:program_id:', e);
    res.status(500).json({ msg: 'Server error' });
  }
});

  // Check for duplicate email
  router.get('/study-abroad/check-email', (req, res) => {
    const { email, exclude_id } = req.query;
    
    if (!email) {
      return res.status(400).json({ msg: 'Email is required' });
    }

    let query = 'SELECT id, university_name, course_name FROM study_abroad WHERE email = ?';
    const params = [email];

    if (exclude_id) {
      query += ' AND id != ?';
      params.push(exclude_id);
    }

    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json({ exists: results.length > 0, programs: results });
    });
  });

  return router;
};