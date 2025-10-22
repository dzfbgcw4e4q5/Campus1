const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Create table if not exists (safe to call on server start)
  const createSql = `
    CREATE TABLE IF NOT EXISTS institue_details (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      institute_id BIGINT NULL,
      institute_title VARCHAR(255) NULL,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(200) NOT NULL,
      phone VARCHAR(30) NOT NULL,
      current_company VARCHAR(200) NULL,
      previous_company VARCHAR(200) NULL,
      skills TEXT NULL,
      notice_period VARCHAR(100) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_inst_id (institute_id),
      INDEX idx_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`;

  db.query(createSql, () => {});

  // POST /api/institue-details - submit an application
  router.post('/institue-details', (req, res) => {
    const {
      institute_id = null,
      institute_title = null,
      name,
      email,
      phone,
      current_company = null,
      previous_company = null,
      skills = null,
      notice_period = null,
    } = req.body || {};

    if (!name || !email || !phone) {
      return res.status(400).json({ msg: 'name, email and phone are required' });
    }

    const sql = `INSERT INTO institue_details
      (institute_id, institute_title, name, email, phone, current_company, previous_company, skills, notice_period)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.query(
      sql,
      [institute_id, institute_title, name, email, phone, current_company, previous_company, skills, notice_period],
      (err, result) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.status(201).json({ id: result.insertId, msg: 'Application stored' });
      }
    );
  });

  // GET /api/institue-details - list applications (optionally filter by institute_id)
  router.get('/institue-details', (req, res) => {
    const { institute_id } = req.query;
    const base = 'SELECT * FROM institue_details';
    const order = ' ORDER BY created_at DESC, id DESC';

    if (institute_id) {
      db.query(`${base} WHERE institute_id = ?${order}`, [institute_id], (err, rows) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.json(rows || []);
      });
    } else {
      db.query(base + order, (err, rows) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.json(rows || []);
      });
    }
  });

  // PUT /api/institue-details/:id - update user
  router.put('/institue-details/:id', (req, res) => {
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      current_company = null,
      previous_company = null,
      skills = null,
      notice_period = null,
    } = req.body || {};
    if (!name || !email || !phone) {
      return res.status(400).json({ msg: 'name, email and phone are required' });
    }
    const sql = `UPDATE institue_details SET
      name = ?, email = ?, phone = ?, current_company = ?, previous_company = ?, skills = ?, notice_period = ?
      WHERE id = ?`;
    db.query(
      sql,
      [name, email, phone, current_company, previous_company, skills, notice_period, id],
      (err, result) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.json({ msg: 'User updated' });
      }
    );
  });

  // DELETE /api/institue-details/:id - delete user
  router.delete('/institue-details/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM institue_details WHERE id = ?', [id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json({ msg: 'User deleted' });
    });
  });

  return router;
};