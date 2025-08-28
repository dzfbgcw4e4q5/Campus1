const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // GET /api/jobs - list jobs with optional filters
  router.get('/jobs', (req, res) => {
    const { title, location, experience } = req.query;
    let sql = 'SELECT id, title, location, experience, company, apply_url, details_url, created_at FROM jobs WHERE 1=1';
    const params = [];

    if (title) {
      sql += ' AND title LIKE ?';
      params.push(`%${title}%`);
    }
    if (location) {
      sql += ' AND location LIKE ?';
      params.push(`%${location}%`);
    }
    if (experience) {
      sql += ' AND experience LIKE ?';
      params.push(`%${experience}%`);
    }

    sql += ' ORDER BY created_at DESC';

    db.query(sql, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results);
    });
  });

  // POST /api/jobs - create job (optional; keep for admin tools)
  router.post('/jobs', (req, res) => {
    const { title, location, experience, company, apply_url, details_url } = req.body;
    if (!title || !location) {
      return res.status(400).json({ msg: 'title and location are required' });
    }
    const sql = 'INSERT INTO jobs (title, location, experience, company, apply_url, details_url) VALUES (?, ?, ?, ?, ?, ?)';
    const params = [title, location, experience || '', company || '', apply_url || '', details_url || ''];

    db.query(sql, params, (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.status(201).json({ id: result.insertId, msg: 'Job created' });
    });
  });

  return router;
};