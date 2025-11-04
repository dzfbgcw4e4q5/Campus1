const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Fetch all study abroad programs with filters (only active ones)
  router.get('/study-abroad', (req, res) => {
    const { university_name, course, specialization, mode_of_program, schedule_type, duration_unit, price_period, eligibility, language, deadline, program_id, email, id } = req.query;
    let query = 'SELECT * FROM study_abroad';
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

  // Fetch all study abroad programs for admin (includes all statuses)
  router.get('/admin/study-abroad', (req, res) => {
    const { university_name, course, specialization, mode_of_program, schedule_type, duration_unit, price_period, eligibility, language, deadline, program_id, email } = req.query;
    let query = 'SELECT * FROM study_abroad';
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

  // Upload new study abroad program
  router.post('/study-abroad', (req, res) => {
    try {
      const {
        university_name, course, course_name, program_id, specialization, contact_no, whatsapp_no, email,
        duration_value, duration_unit, schedule_type, mode_of_program, price_amount,
        price_period, currency, eligibility, language, deadline, description, status = 'Active'
      } = req.body;

      const course_image = req.files ? req.files.course_image : null;
      const university_logo = req.files ? req.files.university_logo : null;

      if (!university_name || !course || !course_name || !contact_no || !whatsapp_no || !duration_value || !price_amount) {
        return res.status(400).json({ msg: 'Missing required fields' });
      }

      const query = `
        INSERT INTO study_abroad (
          university_name, course, course_name, program_id, specialization, contact_no, whatsapp_no, email,
          course_image, university_logo, duration_value, duration_unit, schedule_type, mode_of_program,
          price_amount, price_period, currency, eligibility, language, deadline, description, status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        university_name, course, course_name, program_id || null, specialization || null, contact_no, whatsapp_no, email || null,
        course_image ? course_image.data : null, university_logo ? university_logo.data : null,
        parseInt(duration_value), duration_unit, schedule_type, mode_of_program, parseFloat(price_amount), price_period, currency,
        eligibility || null, language || null, deadline || null, description || null, status
      ];

      db.query(query, params, (err, result) => {
        if (err) {
          console.error('Insert study abroad program error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        const insertedId = result.insertId;
        db.query('SELECT * FROM study_abroad WHERE id = ?', [insertedId], (err, results) => {
          if (err) {
            console.error('Fetch inserted study abroad program error:', err);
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
      console.error('Unexpected error in POST /study-abroad:', e);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // Update existing study abroad program
  router.put('/study-abroad/:id', (req, res) => {
    try {
      const { id } = req.params;
      const fields = req.body;
      const course_image = req.files ? req.files.course_image : null;
      const university_logo = req.files ? req.files.university_logo : null;

      const allowed = new Set([
        'university_name','course','course_name','program_id','specialization','contact_no','whatsapp_no','email',
        'duration_value','duration_unit','schedule_type','mode_of_program','price_amount','price_period','currency',
        'eligibility','language','deadline','description','status'
      ]);

      let setClauses = [];
      let params = [];

      for (const key in fields) {
        if (!allowed.has(key)) continue;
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
        UPDATE study_abroad 
        SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;
      params.push(id);

      db.query(query, params, (err) => {
        if (err) {
          console.error('Update study abroad program error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        db.query('SELECT * FROM study_abroad WHERE id = ?', [id], (err, results) => {
          if (err) {
            console.error('Fetch updated study abroad program error:', err);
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