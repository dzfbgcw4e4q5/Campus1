const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Ensure required columns exist on jobs table (no new table, keep latest application per job)
  const ensureColumns = () => {
    const alters = [
      // Job detail fields
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS role VARCHAR(150) NULL AFTER company",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS description TEXT NULL AFTER role",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS skills TEXT NULL AFTER description",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS responsibilities TEXT NULL AFTER skills",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS type VARCHAR(100) NULL AFTER responsibilities", // work type
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS education VARCHAR(150) NULL AFTER type",
      // Latest applicant fields (single/latest application only)
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_name VARCHAR(150) NULL AFTER details_url",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_email VARCHAR(200) NULL AFTER applicant_name",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_phone VARCHAR(50) NULL AFTER applicant_email",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_years_experience VARCHAR(50) NULL AFTER applicant_phone",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_education VARCHAR(200) NULL AFTER applicant_years_experience",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_skills TEXT NULL AFTER applicant_education",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_resume_filename VARCHAR(255) NULL AFTER applicant_skills",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_resume_mime VARCHAR(100) NULL AFTER applicant_resume_filename",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_resume_blob LONGBLOB NULL AFTER applicant_resume_mime",
      "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS applicant_applied_at TIMESTAMP NULL AFTER applicant_resume_blob",
    ];
    alters.forEach((sql) => db.query(sql, () => {}));
  };
  ensureColumns();

  // GET /api/jobs - list jobs or get details action
  router.get('/jobs', (req, res) => {
    const { title, location, experience, action, id } = req.query;

    // Action: details - return full row
    if (action === 'details' && id) {
      const sql = 'SELECT * FROM jobs WHERE id = ? LIMIT 1';
      db.query(sql, [id], (err, rows) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        if (!rows || rows.length === 0) return res.status(404).json({ msg: 'Job not found' });
        return res.json(rows[0]);
      });
      return;
    }

    // Default: list (include extended fields so details page has them)
    let sql = `SELECT id, title, location, experience, company, apply_url, details_url, created_at,
                      role, description, skills, responsibilities, type, education
               FROM jobs WHERE 1=1`;
    const params = [];

    if (title) { sql += ' AND title LIKE ?'; params.push(`%${title}%`); }
    if (location) { sql += ' AND location LIKE ?'; params.push(`%${location}%`); }
    if (experience) { sql += ' AND experience LIKE ?'; params.push(`%${experience}%`); }

    sql += ' ORDER BY created_at DESC';

    db.query(sql, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results);
    });
  });

  // POST /api/jobs - create job OR apply action
  router.post('/jobs', (req, res) => {
    const { action, id } = req.query;

    // Action: apply (latest application stored in the same jobs row)
    if (action === 'apply') {
      if (!id) return res.status(400).json({ msg: 'job id is required' });
      const b = req.body || {};

      // express-fileupload puts files at req.files
      const file = req.files && req.files.resume ? req.files.resume : null;
      const resume_filename = file ? file.name : null;
      const resume_mime = file ? file.mimetype : null;
      const resume_blob = file ? file.data : null; // Buffer

      const sql = `UPDATE jobs SET
        applicant_name = ?,
        applicant_email = ?,
        applicant_phone = ?,
        applicant_years_experience = ?,
        applicant_education = ?,
        applicant_skills = ?,
        applicant_resume_filename = ?,
        applicant_resume_mime = ?,
        applicant_resume_blob = ?,
        applicant_applied_at = CURRENT_TIMESTAMP
      WHERE id = ?`;

      const params = [
        b.name || null,
        b.email || null,
        b.phone || null,
        b.years_experience || null,
        b.education || null,
        b.skills || null,
        resume_filename,
        resume_mime,
        resume_blob,
        id,
      ];

      db.query(sql, params, (err, result) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        if (result.affectedRows === 0) return res.status(404).json({ msg: 'Job not found' });
        return res.status(200).json({ msg: 'Application submitted' });
      });
      return;
    }

    // Default: create job (admin tool)
    const { title, location, experience, company, apply_url, details_url, role, description, skills, responsibilities, type, education } = req.body;
    if (!title || !location) {
      return res.status(400).json({ msg: 'title and location are required' });
    }

    const sql = `INSERT INTO jobs (title, location, experience, company, apply_url, details_url, role, description, skills, responsibilities, type, education)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const params = [title, location, experience || '', company || '', apply_url || '', details_url || '', role || null, description || null, skills || null, responsibilities || null, type || null, education || null];

    db.query(sql, params, (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.status(201).json({ id: result.insertId, msg: 'Job created' });
    });
  });

  // PUT /api/jobs/:id - update job (partial update)
  router.put('/jobs/:id', (req, res) => {
    const { id } = req.params;
    const allowedFields = ['title','location','experience','company','apply_url','details_url','role','description','skills','responsibilities','type','education'];
    const sets = [];
    const params = [];

    allowedFields.forEach((f) => {
      if (req.body[f] !== undefined) { // allow empty string/null to be explicitly set
        sets.push(`${f} = ?`);
        params.push(req.body[f]);
      }
    });

    if (sets.length === 0) {
      return res.status(400).json({ msg: 'No fields to update' });
    }

    const sql = `UPDATE jobs SET ${sets.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    params.push(id);

    db.query(sql, params, (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Job not found' });
      return res.json({ msg: 'Job updated' });
    });
  });

  // DELETE /api/jobs/:id - delete job
  router.delete('/jobs/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM jobs WHERE id = ?';
    db.query(sql, [id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Job not found' });
      return res.json({ msg: 'Job deleted' });
    });
  });

  return router;
};