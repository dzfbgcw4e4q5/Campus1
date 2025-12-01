const express = require('express');
const mysql = require('mysql2');
const dotenv = require('dotenv');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const programsRoutes = require('./routes/programs');
const studyAbroadRoutes = require('./routes/studyabroad');
const studentsRoutes = require('./routes/students');
const jobsRoutes = require('./routes/jobs');
const institutesRoutes = require('./routes/institutes');
const paymentsRoutes = require('./routes/payments');
const institueDetailsRoutes = require('./routes/institue_details');
const notificationsRoutes = require('./routes/notifications');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');
const dashboardRoutes = require('./routes/dashboard');
const contentRoutes = require('./routes/content');
const jwt = require('jsonwebtoken');
const examPapersRoutes = require('./routes/examPapers');
const partnersRoutes = require('./routes/partners');


// Always load env from backend/.env regardless of current working directory
dotenv.config({ path: path.join(__dirname, '.env') });

// --- Run SQL file to create DB and tables ---
const sqlFilePath = path.join(__dirname, 'sql', 'campus.sql');
let sqlInit = fs.readFileSync(sqlFilePath, 'utf8');

// Extract CREATE DATABASE and everything after USE
const dbNameMatch = sqlInit.match(/CREATE DATABASE\s+IF NOT EXISTS\s+`([^`]+)`/i);
const dbName = dbNameMatch ? dbNameMatch[1] : process.env.DB_NAME;
const createDbSql = dbNameMatch ? dbNameMatch[0] + ';' : '';
const restSql = sqlInit.split(/USE\s+`[^`]+`;/i)[1] || '';

// Create a connection without specifying database for initial setup
const dbInit = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  multipleStatements: true
});

dbInit.query(createDbSql, (err) => {
  if (err) {
    console.error('Error creating database:', err);
    process.exit(1);
  }
  // Now connect to the new DB and run the rest of the SQL
  const dbForTables = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: dbName,
    multipleStatements: true
  });
  dbForTables.query(restSql, (err2) => {
    if (err2) {
      console.error('Error creating tables:', err2);
      process.exit(1);
    }
    dbInit.end();
    dbForTables.end();

    // Initialize Express app
    const app = express();

    // ✅ Root route to verify backend is running
    app.get('/', (req, res) => {
      res.send('Your backend is running successfully!');
    });

    // Configure middleware
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ limit: '10mb', extended: true }));
    app.use(cors({
      origin: ['http://localhost:3000', 'http://localhost:3001', 'https://campus1.in','http://campus1.in'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    }));
    app.use(fileUpload());

    // Support both lowercase and capitalized directory names just in case
    app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
    // Create database connection
    const db = mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
    });

    // Connect to database
    db.connect((err) => {
      if (err) {
        console.error('Error connecting to MySQL:', err);
        process.exit(1);
      }
      console.log('MySQL Connected');

      
      // JWT Authentication Middleware
      const authenticateToken = (req, res, next) => {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        
        if (!token) {
          return res.status(401).json({ success: false, message: 'Authentication required' });
        }
        
        jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
          if (err) {
            return res.status(403).json({ success: false, message: 'Invalid token' });
          }
          req.user = user;
          next();
        });
      };

      // Now that db is connected, set up routes
      app.use('/api/auth', authRoutes(db));
      app.use('/api', programsRoutes(db));
      app.use('/api', studyAbroadRoutes(db));
      app.use('/api', studentsRoutes(db));
      app.use('/api', jobsRoutes(db));
      app.use('/api', institutesRoutes(db));
      app.use('/api', paymentsRoutes(db, authenticateToken)); // Pass auth middleware
      app.use('/api', institueDetailsRoutes(db));
      app.use('/api', notificationsRoutes(db));
      app.use('/api/content', contentRoutes(db));
      app.use('/api/dashboard', dashboardRoutes(db));
      app.use('/api/exam-papers', examPapersRoutes(db));
      app.use('/api/partners', partnersRoutes(db));

      // Start server
      const PORT = process.env.PORT || 5000;
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    });
  });
});