const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = (db) => {
  const router = express.Router();

  // Register route
  router.post('/register', async (req, res) => {
    const { username, email, password, mobileNumber } = req.body;

    if (!username || !email || !password || !mobileNumber) {
      return res.status(400).json({ msg: 'All fields are required' });
    }

    // Check if email exists
    db.query('SELECT * FROM students WHERE email = ?', [email], async (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (results.length > 0) return res.status(400).json({ msg: 'Email already exists' });

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Insert user
      db.query(
        'INSERT INTO students (username, email, password, mobile_number) VALUES (?, ?, ?, ?)',
        [username, email, hashedPassword, mobileNumber],
        (err, result) => {
          if (err) return res.status(500).json({ msg: 'Server error' });
          res.status(201).json({ msg: 'Registration successful' });
        }
      );
    });
  });

  // Login route
  router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: 'Email and password are required' });
    }

    db.query('SELECT * FROM students WHERE email = ?', [email], async (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (results.length === 0) return res.status(400).json({ msg: 'Invalid credentials' });

      const user = results[0];
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

      // Generate JWT token
      const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });

      res.json({ msg: 'Login successful', token });
    });
  });

  // Ensure superadmin table exists (id, username, email, password, profile_image BLOB, image_mime)
  db.query(`
    CREATE TABLE IF NOT EXISTS superadmin (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      username VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      profile_image LONGBLOB NULL,
      image_mime VARCHAR(100) DEFAULT 'image/jpeg',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `, (err) => {
    if (err) console.error('Failed to ensure superadmin table:', err);
  });

  // Ensure admin table exists for collage admins
  db.query(`
    CREATE TABLE IF NOT EXISTS admin (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone_no VARCHAR(20) NULL,
      colg_id VARCHAR(50) NOT NULL,
      password VARCHAR(255) NOT NULL,
      profile_photo LONGBLOB NULL,
      photo_mime VARCHAR(100) DEFAULT 'image/jpeg',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `, (err) => {
    if (err) console.error('Failed to ensure admin table:', err);
  });

  // Superadmin: Register (multipart/form-data)
  router.post('/superadmin/register', async (req, res) => {
    try {
      const { username, email, password } = req.body;
      if (!username || !email || !password) {
        return res.status(400).json({ msg: 'username, email, password are required' });
      }

      // Check existing
      db.query('SELECT id FROM superadmin WHERE email = ?', [email], async (err, rows) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        if (rows.length > 0) return res.status(400).json({ msg: 'Email already registered' });

        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);

        // file upload via express-fileupload
        const file = req.files?.profile;
        const imageBuf = file ? file.data : null;
        const imageMime = file ? (file.mimetype || 'image/jpeg') : null;

        db.query(
          'INSERT INTO superadmin (username, email, password, profile_image, image_mime) VALUES (?, ?, ?, ?, ?)',
          [username, email, hashed, imageBuf, imageMime],
          (err2, result) => {
            if (err2) return res.status(500).json({ msg: 'Server error' });
            return res.status(201).json({ msg: 'Superadmin registered successfully' });
          }
        );
      });
    } catch (e) {
      return res.status(500).json({ msg: 'Server error' });
    }
  });

  // Superadmin: Login
  router.post('/superadmin/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: 'Email and password are required' });

    db.query('SELECT * FROM superadmin WHERE email = ?', [email], async (err, rows) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (rows.length === 0) return res.status(400).json({ msg: 'Invalid credentials' });

      const admin = rows[0];
      const ok = await bcrypt.compare(password, admin.password);
      if (!ok) return res.status(400).json({ msg: 'Invalid credentials' });

      const token = jwt.sign({ adminId: admin.id, role: 'superadmin' }, process.env.JWT_SECRET, { expiresIn: '12h' });
      res.json({
        msg: 'Login successful',
        token,
        admin: {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          image_url: `/api/auth/superadmin/photo/${admin.id}`,
        }
      });
    });
  });

  // Auth middleware for superadmin
  const authAdmin = (req, res, next) => {
    const hdr = req.headers.authorization || '';
    const parts = hdr.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ msg: 'Unauthorized' });
    try {
      const payload = jwt.verify(parts[1], process.env.JWT_SECRET);
      req.adminId = payload.adminId;
      next();
    } catch (e) {
      return res.status(401).json({ msg: 'Invalid token' });
    }
  };

  // Get current superadmin profile (no image blob)
  router.get('/superadmin/me', authAdmin, (req, res) => {
    db.query('SELECT id, username, email FROM superadmin WHERE id = ?', [req.adminId], (err, rows) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (rows.length === 0) return res.status(404).json({ msg: 'Not found' });
      const admin = rows[0];
      res.json({ id: admin.id, username: admin.username, email: admin.email, image_url: `/api/auth/superadmin/photo/${admin.id}` });
    });
  });

  // Serve superadmin photo by id (public for simplicity)
  router.get('/superadmin/photo/:id', (req, res) => {
    const id = req.params.id;
    db.query('SELECT profile_image, image_mime, updated_at FROM superadmin WHERE id = ?', [id], (err, rows) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (rows.length === 0 || !rows[0].profile_image) {
        return res.status(404).json({ msg: 'No image' });
      }
      res.setHeader('Content-Type', rows[0].image_mime || 'image/jpeg');
      // Cache control: let browser cache but allow quick refresh by query param
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Last-Modified', new Date(rows[0].updated_at).toUTCString());
      return res.send(rows[0].profile_image);
    });
  });

  // Update current superadmin photo
  router.put('/superadmin/photo', authAdmin, (req, res) => {
    const file = req.files?.profile;
    if (!file) return res.status(400).json({ msg: 'No file uploaded' });
    const buf = file.data;
    const mime = file.mimetype || 'image/jpeg';
    db.query('UPDATE superadmin SET profile_image = ?, image_mime = ? WHERE id = ?', [buf, mime, req.adminId], (err) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      // Send a cache-busting token based on current time
      res.json({ msg: 'Profile image updated', image_url: `/api/auth/superadmin/photo/${req.adminId}` , t: Date.now() });
    });
  });

  // Delete current superadmin photo
  router.delete('/superadmin/photo', authAdmin, (req, res) => {
    db.query('UPDATE superadmin SET profile_image = NULL WHERE id = ?', [req.adminId], (err) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json({ msg: 'Profile image removed', removed: true });
    });
  });

  // Admin: Register (multipart/form-data)
  router.post('/admin/register', async (req, res) => {
    try {
      const { name, email, password, phone_no, colg_id } = req.body;
      if (!name || !email || !password || !colg_id) {
        return res.status(400).json({ error: 'name, email, password, colg_id are required' });
      }

      // Check existing
      db.query('SELECT id FROM admin WHERE email = ?', [email.toLowerCase()], async (err, rows) => {
        if (err) return res.status(500).json({ error: 'Server error' });
        if (rows.length > 0) return res.status(400).json({ error: 'Email already registered' });

        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);

        // Profile photo via express-fileupload
        const file = req.files?.profile_photo;
        const imageBuf = file ? file.data : null;
        const imageMime = file ? (file.mimetype || 'image/jpeg') : null;

        db.query(
          'INSERT INTO admin (name, email, phone_no, colg_id, password, profile_photo, photo_mime) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [name, email.toLowerCase(), phone_no || null, colg_id, hashed, imageBuf, imageMime],
          (err2, result) => {
            if (err2) return res.status(500).json({ error: 'Server error' });
            const id = result.insertId;
            return res.status(201).json({
              admin: {
                id,
                name,
                email: email.toLowerCase(),
                phone_no: phone_no || null,
                colg_id,
                image_url: `/api/auth/admin/photo/${id}`,
              }
            });
          }
        );
      });
    } catch (e) {
      return res.status(500).json({ error: 'Server error' });
    }
  });

  // Admin: Login
  router.post('/admin/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    db.query('SELECT * FROM admin WHERE email = ?', [email.toLowerCase()], async (err, rows) => {
      if (err) return res.status(500).json({ error: 'Server error' });
      if (rows.length === 0) return res.status(400).json({ error: 'Invalid credentials' });

      const admin = rows[0];
      const ok = await bcrypt.compare(password, admin.password);
      if (!ok) return res.status(400).json({ error: 'Invalid credentials' });

      const token = jwt.sign({ adminId: admin.id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '12h' });
      res.json({
        msg: 'Login successful',
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          phone_no: admin.phone_no,
          colg_id: admin.colg_id,
          image_url: `/api/auth/admin/photo/${admin.id}`
        }
      });
    });
  });

  // Serve admin photo by id
  router.get('/admin/photo/:id', (req, res) => {
    const id = req.params.id;
    db.query('SELECT profile_photo, photo_mime, updated_at FROM admin WHERE id = ?', [id], (err, rows) => {
      if (err) return res.status(500).json({ error: 'Server error' });
      if (rows.length === 0 || !rows[0].profile_photo) {
        return res.status(404).json({ error: 'No image' });
      }
      res.setHeader('Content-Type', rows[0].photo_mime || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Last-Modified', new Date(rows[0].updated_at).toUTCString());
      return res.send(rows[0].profile_photo);
    });
  });


// Get admin by ID
router.get('/admin/:id', (req, res) => {
  const { id } = req.params;
  
  db.query('SELECT id, name, email, phone_no, colg_id FROM admin WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Error fetching admin details:', err);
      return res.status(500).json({ error: 'Server error' });
    }
    
    if (results.length === 0) {
      console.log('Admin not found for ID:', id);
      return res.status(404).json({ error: 'Admin not found' });
    }
    
    const admin = results[0];
    console.log('Admin details found:', admin);
    res.json({
      ...admin,
      image_url: `/api/auth/admin/photo/${admin.id}`
    });
  });
});

  return router;
};