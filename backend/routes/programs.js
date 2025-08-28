const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Fetch all programs with filters
  router.get('/programs', (req, res) => {
    const { university_name, course, specialization, mode_of_program, schedule_type, duration_unit, price_period, eligibility, language, deadline } = req.query;

    let query = 'SELECT * FROM programs WHERE 1=1';
    const params = [];

    if (university_name) {
      query += ' AND university_name LIKE ?';
      params.push(`%${university_name}%`);
    }
    if (course) {
      query += ' AND course = ?';
      params.push(course);
    }
    if (specialization) {
      query += ' AND specialization LIKE ?';
      params.push(`%${specialization}%`);
    }
    if (mode_of_program) {
      query += ' AND mode_of_program = ?';
      params.push(mode_of_program);
    }
    if (schedule_type) {
      query += ' AND schedule_type = ?';
      params.push(schedule_type);
    }
    if (duration_unit) {
      query += ' AND duration_unit = ?';
      params.push(duration_unit);
    }
    if (price_period) {
      query += ' AND price_period = ?';
      params.push(price_period);
    }
    if (eligibility) {
      query += ' AND eligibility LIKE ?';
      params.push(`%${eligibility}%`);
    }
    if (language) {
      query += ' AND language = ?';
      params.push(language);
    }
    if (deadline) {
      query += ' AND deadline = ?';
      params.push(deadline);
    }

    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      const programs = results.map(program => ({
        ...program,
        course_image: program.course_image ? `data:image/jpeg;base64,${Buffer.from(program.course_image).toString('base64')}` : null,
        university_logo: program.university_logo ? `data:image/jpeg;base64,${Buffer.from(program.university_logo).toString('base64')}` : null,
      }));
      res.json(programs);
    });
  });

  // Fetch unique university names
  router.get('/programs/university-names', (req, res) => {
    db.query('SELECT DISTINCT university_name FROM programs', (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.university_name));
    });
  });

  // Fetch unique courses
  router.get('/programs/courses', (req, res) => {
    db.query('SELECT DISTINCT course FROM programs', (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.course));
    });
  });

  // Fetch unique specializations
  router.get('/programs/specializations', (req, res) => {
    db.query('SELECT DISTINCT specialization FROM programs WHERE specialization IS NOT NULL', (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.specialization));
    });
  });

  // Upload new program
  router.post('/programs', (req, res) => {
    const {
      university_name, course, course_name, specialization, contact_no, whatsapp_no,
      duration_value, duration_unit, schedule_type, mode_of_program, price_amount,
      price_period, currency, eligibility, language, deadline, description
    } = req.body;
    const course_image = req.files ? req.files.course_image : null;
    const university_logo = req.files ? req.files.university_logo : null;

    if (!university_name || !course || !course_name || !contact_no || !whatsapp_no || !duration_value || !price_amount) {
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }

    const query = `
      INSERT INTO programs (university_name, course, course_name, specialization, contact_no, whatsapp_no, course_image, university_logo, duration_value, duration_unit, schedule_type, mode_of_program, price_amount, price_period, currency, eligibility, language, deadline, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      university_name, course, course_name, specialization || null, contact_no, whatsapp_no,
      course_image ? course_image.data : null, university_logo ? university_logo.data : null,
      parseInt(duration_value), duration_unit, schedule_type, mode_of_program, parseFloat(price_amount), price_period, currency,
      eligibility || null, language || null, deadline || null, description || null
    ];

    db.query(query, params, (err) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.status(201).json({ msg: 'Program uploaded successfully' });
    });
  });

  // Update existing program
  router.put('/programs/:id', (req, res) => {
    const { id } = req.params;
    const {
      university_name, course, course_name, specialization, contact_no, whatsapp_no,
      duration_value, duration_unit, schedule_type, mode_of_program, price_amount,
      price_period, currency, eligibility, language, deadline, description
    } = req.body;
    const course_image = req.files ? req.files.course_image : null;
    const university_logo = req.files ? req.files.university_logo : null;

    if (!university_name || !course || !course_name || !contact_no || !whatsapp_no || !duration_value || !price_amount) {
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }

    const query = `
      UPDATE programs 
      SET university_name = ?, course = ?, course_name = ?, specialization = ?, contact_no = ?, whatsapp_no = ?,
          course_image = ?, university_logo = ?, duration_value = ?, duration_unit = ?, schedule_type = ?, 
          mode_of_program = ?, price_amount = ?, price_period = ?, currency = ?, eligibility = ?, language = ?, deadline = ?, description = ?
      WHERE id = ?
    `;
    const params = [
      university_name, course, course_name, specialization || null, contact_no, whatsapp_no,
      course_image ? course_image.data : null, university_logo ? university_logo.data : null,
      parseInt(duration_value), duration_unit, schedule_type, mode_of_program, parseFloat(price_amount), price_period, currency,
      eligibility || null, language || null, deadline || null, description || null,
      id
    ];

    db.query(query, params, (err) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json({ msg: 'Program updated successfully' });
    });
  });

  return router;
}