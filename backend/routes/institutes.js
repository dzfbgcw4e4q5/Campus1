const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // GET /api/institutes - list institutes (without image blob)
  router.get('/institutes', (req, res) => {
    const sql = `SELECT id, title, description, duration_hours, schedule, mode, price_amount, currency, order_index
                 FROM institutes
                 ORDER BY COALESCE(order_index, 9999), created_at DESC`;
    db.query(sql, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      const origin = `${req.protocol}://${req.get('host')}`; // e.g., http://localhost:5000
      const withImageUrl = (results || []).map((row) => ({
        ...row,
        image_url: `${origin}/api/institutes/${row.id}/image`,
      }));
      res.json(withImageUrl);
    });
  });

  // GET /api/institutes/:id/image - stream image blob
  router.get('/institutes/:id/image', (req, res) => {
    const { id } = req.params;
    const sql = 'SELECT image, image_mime FROM institutes WHERE id = ? LIMIT 1';
    db.query(sql, [id], (err, results) => {
      if (err) return res.status(500).send('Server error');
      if (!results || results.length === 0 || !results[0].image) return res.status(404).send('Image not found');
      const { image, image_mime } = results[0];
      res.set('Content-Type', image_mime || 'image/jpeg');
      res.send(image);
    });
  });

  // POST /api/institutes - create (expects base64 image)
  router.post('/institutes', (req, res) => {
    const {
      title,
      description = '',
      duration_hours = null,
      schedule = 'Weekend',
      mode = 'Online',
      price_amount = 0,
      currency = 'INR',
      order_index = null,
      image_base64 = '',
      image_mime = 'image/jpeg',
    } = req.body || {};

    if (!title) return res.status(400).json({ msg: 'title is required' });

    let imageBuffer = null;
    try {
      if (image_base64) {
        const stripped = image_base64.replace(/^data:[^;]+;base64,/, '');
        imageBuffer = Buffer.from(stripped, 'base64');
      }
    } catch (e) {
      return res.status(400).json({ msg: 'Invalid image_base64' });
    }

    const sql = `INSERT INTO institutes
      (title, description, duration_hours, schedule, mode, price_amount, currency, order_index, image, image_mime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.query(
      sql,
      [title, description, duration_hours, schedule, mode, price_amount, currency, order_index, imageBuffer, image_mime],
      (err, result) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.status(201).json({ id: result.insertId, msg: 'Institute created' });
      }
    );
  });

  // PUT /api/institutes/:id - update (image optional, send base64 to change)
  router.put('/institutes/:id', (req, res) => {
    const { id } = req.params;
    const {
      title,
      description,
      duration_hours,
      schedule,
      mode,
      price_amount,
      currency,
      order_index,
      image_base64,
      image_mime = 'image/jpeg',
    } = req.body || {};

    const fields = [];
    const values = [];

    // Only update fields that are provided (not undefined)
    if (typeof title !== 'undefined') { fields.push('title = ?'); values.push(title); }
    if (typeof description !== 'undefined') { fields.push('description = ?'); values.push(description); }
    if (typeof duration_hours !== 'undefined') { fields.push('duration_hours = ?'); values.push(duration_hours); }
    if (typeof schedule !== 'undefined') { fields.push('schedule = ?'); values.push(schedule); }
    if (typeof mode !== 'undefined') { fields.push('mode = ?'); values.push(mode); }
    if (typeof price_amount !== 'undefined') { fields.push('price_amount = ?'); values.push(price_amount); }
    if (typeof currency !== 'undefined') { fields.push('currency = ?'); values.push(currency); }
    if (typeof order_index !== 'undefined') { fields.push('order_index = ?'); values.push(order_index); }

    // Image update only if base64 provided and non-empty
    if (typeof image_base64 !== 'undefined') {
      if (image_base64) {
        try {
          const stripped = image_base64.replace(/^data:[^;]+;base64,/, '');
          const imageBuffer = Buffer.from(stripped, 'base64');
          fields.push('image = ?'); values.push(imageBuffer);
          fields.push('image_mime = ?'); values.push(image_mime || 'image/jpeg');
        } catch (e) {
          return res.status(400).json({ msg: 'Invalid image_base64' });
        }
      } else {
        // Explicitly clear image if empty string provided
        fields.push('image = NULL');
        fields.push('image_mime = ?'); values.push('image/jpeg');
      }
    }

    if (fields.length === 0) return res.status(400).json({ msg: 'No fields to update' });

    const sql = `UPDATE institutes SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    values.push(id);

    db.query(sql, values, (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Not found' });
      res.json({ msg: 'Institute updated' });
    });
  });

  // DELETE /api/institutes/:id - delete row
  router.delete('/institutes/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM institutes WHERE id = ?';
    db.query(sql, [id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Not found' });
      res.json({ msg: 'Institute deleted' });
    });
  });

  // GET /api/institutes/applied-ids - get all institute IDs user has applied to
router.get('/institutes/applied-ids', (req, res) => {
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({ msg: 'Email is required' });
  }

  const sql = 'SELECT institute_id FROM institue_details WHERE email = ?';
  db.query(sql, [email], (err, results) => {
    if (err) return res.status(500).json({ msg: 'Server error' });
    const appliedIds = results.map(row => row.institute_id);
    res.json({ appliedIds });
  });
});

// POST /api/institue-details - with duplicate check
router.post('/institue-details', (req, res) => {
  const {
    institute_id,
    institute_title,
    name,
    email,
    phone,
    current_company,
    previous_company,
    skills,
    notice_period
  } = req.body;

  // Check if user has already applied to this institute
  const checkSql = 'SELECT id FROM institue_details WHERE institute_id = ? AND email = ? LIMIT 1';
  db.query(checkSql, [institute_id, email], (err, results) => {
    if (err) return res.status(500).json({ msg: 'Server error' });
    
    if (results.length > 0) {
      return res.status(409).json({ msg: 'You have already applied to this institute' });
    }

    // Insert new application
    const insertSql = `INSERT INTO institue_details 
      (institute_id, institute_title, name, email, phone, current_company, previous_company, skills, notice_period) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.query(insertSql, [
      institute_id, institute_title, name, email, phone, 
      current_company, previous_company, skills, notice_period
    ], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.status(201).json({ id: result.insertId, msg: 'Application submitted successfully' });
    });
  });
});

  return router;
};