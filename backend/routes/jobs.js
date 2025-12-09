
const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Ensure required columns exist on jobs table
  const ensureColumns = () => {
    console.log('Ensuring database columns exist...');
    
    // Create job_users table first
    db.query(createJobUsersTable, (err) => {
      if (err) console.error('Error creating job_users table:', err.message);
    });

    // Function to safely add a column
    const addColumnIfNotExists = (table, column, definition, afterColumn = '') => {
      const checkSql = `SELECT COUNT(*) as count FROM information_schema.columns 
                       WHERE table_schema = DATABASE() 
                       AND table_name = '${table}' 
                       AND column_name = '${column}'`;
      
      db.query(checkSql, (checkErr, checkResult) => {
        if (checkErr) {
          console.error(`Error checking column ${column}:`, checkErr.message);
          return;
        }
        
        if (checkResult[0].count === 0) {
          const alterSql = `ALTER TABLE ${table} ADD COLUMN ${column} ${definition} ${afterColumn ? 'AFTER ' + afterColumn : ''}`;
          db.query(alterSql, (alterErr) => {
            if (alterErr) {
              console.error(`Error adding column ${column}:`, alterErr.message);
            } else {
              console.log(`✓ Added column ${table}.${column}`);
            }
          });
        } else {
          console.log(`✓ Column ${table}.${column} already exists`);
        }
      });
    };

    // Add columns to jobs table
    addColumnIfNotExists('jobs', 'role', 'VARCHAR(150) NULL', 'company');
    addColumnIfNotExists('jobs', 'description', 'TEXT NULL', 'role');
    addColumnIfNotExists('jobs', 'skills', 'TEXT NULL', 'description');
    addColumnIfNotExists('jobs', 'responsibilities', 'TEXT NULL', 'skills');
    addColumnIfNotExists('jobs', 'type', 'VARCHAR(100) NULL', 'responsibilities');
    addColumnIfNotExists('jobs', 'education', 'VARCHAR(150) NULL', 'type');
    
    // Applicant fields in jobs table
    addColumnIfNotExists('jobs', 'applicant_name', 'VARCHAR(150) NULL', 'details_url');
    addColumnIfNotExists('jobs', 'applicant_email', 'VARCHAR(200) NULL', 'applicant_name');
    addColumnIfNotExists('jobs', 'applicant_phone', 'VARCHAR(50) NULL', 'applicant_email');
    addColumnIfNotExists('jobs', 'applicant_years_experience', 'VARCHAR(50) NULL', 'applicant_phone');
    addColumnIfNotExists('jobs', 'applicant_education', 'VARCHAR(200) NULL', 'applicant_years_experience');
    addColumnIfNotExists('jobs', 'applicant_skills', 'TEXT NULL', 'applicant_education');
    
    // NEW fields for jobs table
    addColumnIfNotExists('jobs', 'applicant_current_company', 'VARCHAR(200) NULL', 'applicant_skills');
    addColumnIfNotExists('jobs', 'applicant_previous_company', 'VARCHAR(200) NULL', 'applicant_current_company');
    addColumnIfNotExists('jobs', 'applicant_notice_period', 'VARCHAR(50) NULL', 'applicant_previous_company');
    
    addColumnIfNotExists('jobs', 'applicant_resume_filename', 'VARCHAR(255) NULL', 'applicant_notice_period');
    addColumnIfNotExists('jobs', 'applicant_resume_mime', 'VARCHAR(100) NULL', 'applicant_resume_filename');
    addColumnIfNotExists('jobs', 'applicant_resume_blob', 'LONGBLOB NULL', 'applicant_resume_mime');
    addColumnIfNotExists('jobs', 'applicant_applied_at', 'TIMESTAMP NULL', 'applicant_resume_blob');

    // Add new columns to job_users table
    addColumnIfNotExists('job_users', 'current_company', 'VARCHAR(200) NULL', 'skills');
    addColumnIfNotExists('job_users', 'previous_company', 'VARCHAR(200) NULL', 'current_company');
    addColumnIfNotExists('job_users', 'notice_period', 'VARCHAR(50) NULL', 'previous_company');
  };
  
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
      current_company VARCHAR(200) NULL,
      previous_company VARCHAR(200) NULL,
      notice_period VARCHAR(50) NULL,
      resume_filename VARCHAR(255) NULL,
      resume_mime VARCHAR(100) NULL,
      resume_blob LONGBLOB NULL,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_job_id (job_id),
      INDEX idx_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `;

  // Initialize database
  ensureColumns();

  // GET /api/jobs - list jobs or get details action
  router.get('/jobs', (req, res) => {
    const { title, location, experience, action, id } = req.query;

    // Action: details - return full row
    if (action === 'details' && id) {
      const sql = 'SELECT * FROM jobs WHERE id = ? LIMIT 1';
      db.query(sql, [id], (err, rows) => {
        if (err) {
          console.error('Error fetching job details:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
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
      if (err) {
        console.error('Error fetching jobs:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(results);
    });
  });

  // POST /api/jobs - create job OR apply action
  router.post('/jobs', (req, res) => {
    const { action, id } = req.query;
    console.log('POST /jobs called with action:', action, 'id:', id);

    // Action: apply (latest application stored in the same jobs row)
    if (action === 'apply') {
      if (!id) return res.status(400).json({ msg: 'job id is required' });
      
      console.log('Applying for job ID:', id);
      console.log('Request body keys:', Object.keys(req.body || {}));
      console.log('Files:', req.files ? Object.keys(req.files) : 'No files');
      
      const b = req.body || {};

      // express-fileupload puts files at req.files
      const file = req.files && req.files.resume ? req.files.resume : null;
      const resume_filename = file ? file.name : null;
      const resume_mime = file ? file.mimetype : null;
      const resume_blob = file ? file.data : null; // Buffer

      console.log('Resume file:', resume_filename ? 'Uploaded' : 'Not uploaded');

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
          if (dupErr) {
            console.error('Duplicate check error:', dupErr);
            return res.status(500).json({ msg: 'Server error checking duplicate application' });
          }
          
          if (dupRows && dupRows.length > 0) {
            return res.status(409).json({ msg: 'You have already applied for this job.' });
          }

          // Update latest applicant in jobs table
          const updateJobsSql = `UPDATE jobs SET
            applicant_name = ?,
            applicant_email = ?,
            applicant_phone = ?,
            applicant_years_experience = ?,
            applicant_education = ?,
            applicant_skills = ?,
            applicant_current_company = ?,
            applicant_previous_company = ?,
            applicant_notice_period = ?,
            applicant_resume_filename = ?,
            applicant_resume_mime = ?,
            applicant_resume_blob = ?,
            applicant_applied_at = CURRENT_TIMESTAMP
          WHERE id = ?`;

          const jobsParams = [
            b.name || null,
            b.email || null,
            b.phone || null,
            b.years_experience || null,
            b.education || null,
            b.skills || null,
            b.current_company || null,
            b.previous_company || null,
            b.notice_period || null,
            resume_filename,
            resume_mime,
            resume_blob,
            id,
          ];

          console.log('Updating jobs table with params:', jobsParams);

          db.query(updateJobsSql, jobsParams, (jobsErr, jobsResult) => {
            if (jobsErr) {
              console.error('Error updating jobs table:', jobsErr);
              console.error('SQL:', updateJobsSql);
              return res.status(500).json({ msg: 'Server error updating job: ' + jobsErr.message });
            }
            
            if (jobsResult.affectedRows === 0) {
              return res.status(404).json({ msg: 'Job not found' });
            }

            console.log('Jobs table updated successfully');

            // Also insert into job_users table
            const insertUserSql = `INSERT INTO job_users
              (job_id, name, email, phone, years_experience, education, skills, 
               current_company, previous_company, notice_period,
               resume_filename, resume_mime, resume_blob)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            
            const userParams = [
              id,
              b.name || null,
              b.email || null,
              b.phone || null,
              b.years_experience || null,
              b.education || null,
              b.skills || null,
              b.current_company || null,
              b.previous_company || null,
              b.notice_period || null,
              resume_filename,
              resume_mime,
              resume_blob,
            ];

            console.log('Inserting into job_users with params:', userParams);

            db.query(insertUserSql, userParams, (userErr, userResult) => {
              if (userErr) {
                console.error('Error inserting into job_users:', userErr);
                console.error('SQL:', insertUserSql);
                return res.status(500).json({ msg: 'Server error saving applicant: ' + userErr.message });
              }
              
              console.log('Application submitted successfully, applicant ID:', userResult.insertId);
              return res.status(200).json({ 
                msg: 'Application submitted successfully',
                applicantId: userResult.insertId 
              });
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
      if (err) {
        console.error('Error creating job:', err);
        return res.status(500).json({ msg: 'Server error creating job' });
      }
      res.status(201).json({ id: result.insertId, msg: 'Job created' });
    });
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
    current_company = null,
    previous_company = null,
    notice_period = null,
  } = req.body || {};
  
  if (!name || !email || !phone) {
    return res.status(400).json({ msg: 'name, email and phone are required' });
  }
  
  const sql = `UPDATE job_users SET
    name = ?, email = ?, phone = ?, years_experience = ?, education = ?, skills = ?,
    current_company = ?, previous_company = ?, notice_period = ?
    WHERE id = ?`;
  
  db.query(
    sql,
    [name, email, phone, years_experience, education, skills, current_company, previous_company, notice_period, id],
    (err, result) => {
      if (err) {
        console.error('Error updating job user:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json({ msg: 'User updated' });
    }
  );
});
  // DELETE /api/jobs/:id - delete job
  router.delete('/jobs/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM jobs WHERE id = ?';
    db.query(sql, [id], (err, result) => {
      if (err) {
        console.error('Error deleting job:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Job not found' });
      return res.json({ msg: 'Job deleted' });
    });
  });

  // In your server file (jobs.js), update the PUT endpoint
router.put('/jobs/:id', (req, res) => {
  const { id } = req.params;
  const { title, location, experience, company, apply_url, details_url, role, description, skills, responsibilities, type, education } = req.body;

  if (!title || !location) {
    return res.status(400).json({ msg: 'title and location are required' });
  }

  const sql = `UPDATE jobs SET 
    title=?, location=?, experience=?, company=?, apply_url=?, details_url=?, 
    role=?, description=?, skills=?, responsibilities=?, type=?, education=? 
    WHERE id=?`;
  
  const params = [title, location, experience, company, apply_url, details_url, role, description, skills, responsibilities, type, education, id];

  db.query(sql, params, (err, result) => {
    if (err) {
      console.error('Error updating job:', err);
      return res.status(500).json({ msg: 'Server error updating job' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ msg: 'Job not found' });
    }
    return res.json({ msg: 'Job updated successfully' });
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
      if (err) {
        console.error('Error fetching job users:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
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
        if (err) {
          console.error('Error fetching resume:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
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
      current_company = null,
      previous_company = null,
      notice_period = null,
    } = req.body || {};
    
    if (!name || !email || !phone) {
      return res.status(400).json({ msg: 'name, email and phone are required' });
    }
    
    const sql = `UPDATE job_users SET
      name = ?, email = ?, phone = ?, years_experience = ?, education = ?, skills = ?,
      current_company = ?, previous_company = ?, notice_period = ?
      WHERE id = ?`;
    
    db.query(
      sql,
      [name, email, phone, years_experience, education, skills, current_company, previous_company, notice_period, id],
      (err, result) => {
        if (err) {
          console.error('Error updating job user:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        res.json({ msg: 'User updated' });
      }
    );
  });

  // DELETE /api/job-users/:id - delete job applicant
  router.delete('/job-users/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM job_users WHERE id = ?', [id], (err, result) => {
      if (err) {
        console.error('Error deleting job user:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json({ msg: 'User deleted' });
    });
  });

  return router;
};
