const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
module.exports = (db) => {
  const router = express.Router();
  
  // Session store setup with cleanup configuration
  const sessionStore = new MySQLStore({
    expiration: 1000 * 60 * 1, // 1 minute
    checkExpirationInterval: 1000 * 60, // Check every minute
    clearExpired: true, // Enable automatic cleanup
  }, db);
  
  // Apply session middleware directly to the router
  const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 1, // 1 minute
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true
    }
  });
  
  router.use(sessionMiddleware);
  
  // Admin authentication middleware
  const requireAdminAuth = (req, res, next) => {
    if (req.session && req.session.adminId) {
      return next();
    }
    return res.status(401).json({ error: 'Unauthorized' });
  };

  // Session cleanup job to clear expired session_ids from admin table
  const clearExpiredSessions = () => {
    const now = Math.floor(Date.now() / 1000); // Current time in seconds
    
    // Update admin table to clear session_id for expired sessions
    db.query(
      `UPDATE admin 
       SET session_id = NULL 
       WHERE session_id IN (
         SELECT session_id FROM sessions WHERE expires < ?
       )`,
      [now],
      (err) => {
        if (err) console.error('Error clearing expired sessions:', err);
      }
    );
  };
  
  // Run cleanup job every minute
  setInterval(clearExpiredSessions, 60 * 1000);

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
      session_id VARCHAR(255) NULL,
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
      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });
      
      // Check if session exists
      if (!req.session) {
        return res.status(500).json({ error: 'Session not available' });
      }
      
      // Create a new session
      req.session.regenerate((err) => {
        if (err) {
          console.error('Session regeneration error:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        // Set session data
        req.session.adminId = admin.id;
        req.session.role = 'admin';
        
        // Update admin record with session ID
        db.query('UPDATE admin SET session_id = ? WHERE id = ?', [req.sessionID, admin.id], (err) => {
          if (err) {
            console.error('Error updating session ID:', err);
            return res.status(500).json({ error: 'Server error' });
          }
          
          // Save session
          req.session.save((err) => {
            if (err) {
              console.error('Session save error:', err);
              return res.status(500).json({ error: 'Server error' });
            }
            
            res.json({
              msg: 'Login successful',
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
      });
    });
  });
  
  // Admin: Logout - Fixed
  router.post('/admin/logout', (req, res) => {
    // Check if session exists
    if (!req.session) {
      return res.status(400).json({ error: 'No active session' });
    }
    
    const adminId = req.session.adminId;
    
    // Destroy session
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destroy error:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      // Clear session ID from database
      db.query('UPDATE admin SET session_id = NULL WHERE id = ?', [adminId], (err) => {
        if (err) {
          console.error('Error clearing session ID:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        res.json({ msg: 'Logout successful' });
      });
    });
  });

  // Serve admin photo by id - now protected
  router.get('/admin/photo/:id', requireAdminAuth, (req, res) => {
    const requestedId = parseInt(req.params.id);
    const adminId = req.session.adminId;
    
    // Ensure admin can only access their own photo
    if (requestedId !== adminId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    db.query('SELECT profile_photo, photo_mime, updated_at FROM admin WHERE id = ?', [adminId], (err, rows) => {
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
  
  // Get admin by ID - now protected
  router.get('/admin/:id', requireAdminAuth, (req, res) => {
    const requestedId = parseInt(req.params.id);
    const adminId = req.session.adminId;
    
    // Ensure admin can only access their own profile
    if (requestedId !== adminId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    db.query('SELECT id, name, email, phone_no, colg_id FROM admin WHERE id = ?', [adminId], (err, results) => {
      if (err) {
        console.error('Error fetching admin details:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      if (results.length === 0) {
        console.log('Admin not found for ID:', adminId);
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
  
  // Update admin photo - now protected
  router.put('/admin/photo', requireAdminAuth, (req, res) => {
    const adminId = req.session.adminId;
    const file = req.files?.profile_photo;
    
    if (!file) return res.status(400).json({ error: 'No file uploaded' });
    
    const buf = file.data;
    const mime = file.mimetype || 'image/jpeg';
    
    db.query('UPDATE admin SET profile_photo = ?, photo_mime = ? WHERE id = ?', [buf, mime, adminId], (err) => {
      if (err) return res.status(500).json({ error: 'Server error' });
      res.json({ 
        msg: 'Profile image updated', 
        image_url: `/api/auth/admin/photo/${adminId}`,
        t: Date.now() 
      });
    });
  });
  
  // Delete admin photo - now protected
  router.delete('/admin/photo', requireAdminAuth, (req, res) => {
    const adminId = req.session.adminId;
    
    db.query('UPDATE admin SET profile_photo = NULL WHERE id = ?', [adminId], (err) => {
      if (err) return res.status(500).json({ error: 'Server error' });
      res.json({ msg: 'Profile image removed', removed: true });
    });
  });

  return router;
};