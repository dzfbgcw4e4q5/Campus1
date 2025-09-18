const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Fetch all programs with filters (only active ones)
  router.get('/programs', (req, res) => {
    const { university_name, course, specialization, mode_of_program, schedule_type, duration_unit, price_period, eligibility, language, deadline, colg_id, email } = req.query;
    let query = 'SELECT * FROM programs';
    const params = [];
    let conditions = [];
    conditions.push('status = "Active"');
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
    if (colg_id) {
      conditions.push('colg_id = ?');
      params.push(colg_id);
    }
    if (email) {
      conditions.push('email LIKE ?');
      params.push(`%${email}%`);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      const programs = results.map(program => ({
        ...program,
        course_image: program.course_image ? `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
        university_logo: program.university_logo ? `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null,
      }));
      res.json(programs);
    });
  });

  router.get('/admin/programs', (req, res) => {
    const { university_name, course, specialization, mode_of_program, schedule_type, duration_unit, price_period, eligibility, language, deadline, colg_id, email } = req.query;
    let query = 'SELECT * FROM programs';
    const params = [];
    let conditions = [];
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
    if (colg_id) {
      conditions.push('colg_id = ?');
      params.push(colg_id);
    }
    if (email) {
      conditions.push('email LIKE ?');
      params.push(`%${email}%`);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      const programs = results.map(program => ({
        ...program,
        course_image: program.course_image ? `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
        university_logo: program.university_logo ? `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null,
      }));
      res.json(programs);
    });
  });

  // Fetch unique university names (only active programs)
  router.get('/programs/university-names', (req, res) => {
    const { course, specialization } = req.query;
    let query = 'SELECT DISTINCT university_name FROM programs WHERE status = "Active"';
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
  router.get('/programs/courses', (req, res) => {
    const { university, specialization } = req.query;
    let query = 'SELECT DISTINCT course FROM programs WHERE status = "Active"';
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
  router.get('/programs/specializations', (req, res) => {
    const { university, course } = req.query;
    let query = 'SELECT DISTINCT specialization FROM programs WHERE status = "Active" AND specialization IS NOT NULL';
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

  // Upload new program
  router.post('/programs', (req, res) => {
    try {
      const {
        university_name, course, course_name, colg_id, specialization, contact_no, whatsapp_no, email,
        duration_value, duration_unit, schedule_type, mode_of_program, price_amount,
        price_period, currency, eligibility, language, deadline, description, status = 'Active'
      } = req.body;

      const course_image = req.files ? req.files.course_image : null;
      const university_logo = req.files ? req.files.university_logo : null;

      if (!university_name || !course || !course_name || !contact_no || !whatsapp_no || !duration_value || !price_amount) {
        return res.status(400).json({ msg: 'All required fields must be filled' });
      }

      const query = `
        INSERT INTO programs (
          university_name, course, course_name, colg_id, specialization, contact_no, whatsapp_no, email,
          course_image, university_logo, duration_value, duration_unit, schedule_type, mode_of_program,
          price_amount, price_period, currency, eligibility, language, deadline, description, status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        university_name, course, course_name, colg_id || null, specialization || null, contact_no, whatsapp_no, email || null,
        course_image ? course_image.data : null, university_logo ? university_logo.data : null,
        parseInt(duration_value), duration_unit, schedule_type, mode_of_program, parseFloat(price_amount), price_period, currency,
        eligibility || null, language || null, deadline || null, description || null, status
      ];

      db.query(query, params, (err, result) => {
        if (err) {
          console.error('Insert program error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        const insertedId = result.insertId;
        db.query('SELECT * FROM programs WHERE id = ?', [insertedId], (err, results) => {
          if (err) {
            console.error('Fetch inserted program error:', err);
            return res.status(500).json({ msg: 'Server error' });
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
    } catch (e) {
      console.error('Unexpected error in POST /programs:', e);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // Update existing program
  router.put('/programs/:id', (req, res) => {
    try {
      const { id } = req.params;
      const fields = req.body;
      const course_image = req.files ? req.files.course_image : null;
      const university_logo = req.files ? req.files.university_logo : null;

      // Only allow known columns to be updated.
      const allowed = new Set([
        'university_name','course','course_name','colg_id','specialization','contact_no','whatsapp_no','email',
        'duration_value','duration_unit','schedule_type','mode_of_program','price_amount','price_period','currency',
        'eligibility','language','deadline','description','status'
      ]);

      let setClauses = [];
      let params = [];

      for (const key in fields) {
        if (!allowed.has(key)) continue; // ignore unknown fields
        if (fields[key] !== undefined) {
          setClauses.push(`${key} = ?`);
          params.push(fields[key]);
        }
      }

      if (course_image) {
        setClauses.push('course_image = ?');
        params.push(course_image.data);
      }
      if (university_logo) {
        setClauses.push('university_logo = ?');
        params.push(university_logo.data);
      }

      if (setClauses.length === 0) {
        return res.status(400).json({ msg: 'No fields to update' });
      }

      const query = `
        UPDATE programs 
        SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;
      params.push(id);

      db.query(query, params, (err) => {
        if (err) {
          console.error('Update program error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        db.query('SELECT * FROM programs WHERE id = ?', [id], (err, results) => {
          if (err) {
            console.error('Fetch updated program error:', err);
            return res.status(500).json({ msg: 'Server error' });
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
      console.error('Unexpected error in PUT /programs/:id:', e);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // Delete program
  router.delete('/programs/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM programs WHERE id = ?', [id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Program not found' });
      res.json({ msg: 'Program deleted successfully' });
    });
  });

  // Update program status
  router.put('/programs/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status || !['Active', 'On Hold'].includes(status)) {
      return res.status(400).json({ msg: 'Invalid status' });
    }
    
    const sql = 'UPDATE programs SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    db.query(sql, [status, id], (err, result) => {
      if (err) {
        console.error('Error updating program status:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: 'Program not found' });
      }
      res.json({ msg: 'Status updated successfully' });
    });
  });

  // Fetch distinct active colleges
router.get('/colleges', (req, res) => {
  const query = `
    SELECT DISTINCT colg_id, university_name 
    FROM programs 
    WHERE status = "Active" AND colg_id IS NOT NULL
    ORDER BY university_name
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching colleges:', err);
      return res.status(500).json({ success: false, msg: 'Server error' });
    }
    
    // Transform the results to have id and name properties
    const colleges = results.map(row => ({
      id: row.colg_id,
      name: row.university_name
    }));
    
    res.json({ success: true, colleges });
  });
});

  // Fetch distinct courses for a college
  router.get('/admin/courses', (req, res) => {
    const { colg_id } = req.query;
    if (!colg_id) {
      return res.status(400).json({ msg: 'College ID is required' });
    }
    
    const query = 'SELECT DISTINCT course FROM programs WHERE colg_id = ? AND course IS NOT NULL';
    db.query(query, [colg_id], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.course));
    });
  });

  // Fetch distinct specializations for a college
  router.get('/admin/specializations', (req, res) => {
    const { colg_id } = req.query;
    if (!colg_id) {
      return res.status(400).json({ msg: 'College ID is required' });
    }
    
    const query = 'SELECT DISTINCT specialization FROM programs WHERE colg_id = ? AND specialization IS NOT NULL';
    db.query(query, [colg_id], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.specialization));
    });
  });

  // Add this route before 'return router;'
  // GET /api/enrollments?email=...
  router.get('/enrollments', (req, res) => {
    const { email } = req.query;
    if (!email) return res.status(400).json({ msg: 'Email is required' });
    db.query(
      'SELECT * FROM enroll WHERE email = ? AND course_completed = 1',
      [email],
      (err, results) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.json(results);
      }
    );
  });


  // Returns: { email, name, colg_id } for the admin of the given college
  router.get('/admin-email', (req, res) => {
    const { colg_id } = req.query;
    if (!colg_id) return res.status(400).json({ msg: 'colg_id is required' });
    db.query(
      'SELECT email, name, colg_id FROM admin WHERE colg_id = ? LIMIT 1',
      [colg_id],
      (err, rows) => {
        if (err) {
          console.error('Error fetching admin email by colg_id:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        if (!rows || rows.length === 0) {
          return res.status(404).json({ msg: 'Admin not found for this college' });
        }
        res.json(rows[0]);
      }
    );
  });



  return router;
};