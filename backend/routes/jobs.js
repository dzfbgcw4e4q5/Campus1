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

  // Create job_users table if not exists
  const createJobUsersTable = `
    CREATE TABLE IF NOT EXISTS job_users (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      job_id BIGINT NOT NULL,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(200) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      years_experience VARCHAR(50) NULL,
      education VARCHAR(200) NULL,
      skills TEXT NULL,
      resume_filename VARCHAR(255) NULL,
      resume_mime VARCHAR(100) NULL,
      resume_blob LONGBLOB NULL,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_job_id (job_id),
      INDEX idx_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `;
  db.query(createJobUsersTable, () => {});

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

      // Prevent duplicate application for same job by same email
      const applicantEmail = b.email || null;
      if (!applicantEmail) {
        return res.status(400).json({ msg: 'Applicant email is required' });
      }

      // Check if already applied
      db.query(
        'SELECT id FROM job_users WHERE job_id = ? AND email = ? LIMIT 1',
        [id, applicantEmail],
        (dupErr, dupRows) => {
          if (dupErr) return res.status(500).json({ msg: 'Server error' });
          if (dupRows && dupRows.length > 0) {
            return res.status(409).json({ msg: 'You have already applied for this job.' });
          }

          // Update latest applicant in jobs table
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

            // Also insert into job_users table
            const insertUserSql = `INSERT INTO job_users
              (job_id, name, email, phone, years_experience, education, skills, resume_filename, resume_mime, resume_blob)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            const userParams = [
              id,
              b.name || null,
              b.email || null,
              b.phone || null,
              b.years_experience || null,
              b.education || null,
              b.skills || null,
              resume_filename,
              resume_mime,
              resume_blob,
            ];
            db.query(insertUserSql, userParams, (userErr) => {
              if (userErr) return res.status(500).json({ msg: 'Server error (user)' });
              return res.status(200).json({ msg: 'Application submitted' });
            });
          });
        }
      );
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

  // GET /api/job-users - list all job applicants (with job title and has_resume)
  router.get('/job-users', (req, res) => {
    const sql = `
      SELECT ju.*, j.title AS job_title,
        CASE WHEN ju.resume_blob IS NOT NULL AND ju.resume_filename IS NOT NULL THEN 1 ELSE 0 END AS has_resume
      FROM job_users ju
      LEFT JOIN jobs j ON ju.job_id = j.id
      ORDER BY ju.applied_at DESC, ju.id DESC
    `;
    db.query(sql, (err, rows) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(rows || []);
    });
  });

  // GET /api/job-users/:id/resume - download resume file for applicant
  router.get('/job-users/:id/resume', (req, res) => {
    const { id } = req.params;
    db.query(
      'SELECT resume_blob, resume_filename, resume_mime FROM job_users WHERE id = ? LIMIT 1',
      [id],
      (err, rows) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        if (!rows || rows.length === 0) return res.status(404).json({ msg: 'Resume not found' });
        const { resume_blob, resume_filename, resume_mime } = rows[0];
        if (!resume_blob) return res.status(404).json({ msg: 'No resume uploaded' });
        res.setHeader('Content-Type', resume_mime || 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${resume_filename || 'resume'}"`);
        res.send(resume_blob);
      }
    );
  });

  // PUT /api/job-users/:id - update job applicant
  router.put('/job-users/:id', (req, res) => {
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      years_experience = null,
      education = null,
      skills = null,
    } = req.body || {};
    if (!name || !email || !phone) {
      return res.status(400).json({ msg: 'name, email and phone are required' });
    }
    const sql = `UPDATE job_users SET
      name = ?, email = ?, phone = ?, years_experience = ?, education = ?, skills = ?
      WHERE id = ?`;
    db.query(
      sql,
      [name, email, phone, years_experience, education, skills, id],
      (err, result) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.json({ msg: 'User updated' });
      }
    );
  });

  // DELETE /api/job-users/:id - delete job applicant
  router.delete('/job-users/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM job_users WHERE id = ?', [id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json({ msg: 'User deleted' });
    });
  });

  return router;
};