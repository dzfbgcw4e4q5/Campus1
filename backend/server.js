const express = require('express');
const mysql = require('mysql2');
const dotenv = require('dotenv');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const programsRoutes = require('./routes/programs');
const studentsRoutes = require('./routes/students');
const jobsRoutes = require('./routes/jobs');
const institutesRoutes = require('./routes/institutes');
const paymentsRoutes = require('./routes/payments');
const institueDetailsRoutes = require('./routes/institue_details');
const fileUpload = require('express-fileupload');
const path = require('path');

// Always load env from backend/.env regardless of current working directory
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
})); // Allow frontend origin(s) and auth headers
// Put file upload middleware BEFORE body parsers, otherwise req.files will be empty
app.use(fileUpload({
  useTempFiles: false,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically (optional)
// Support both lowercase and capitalized directory names just in case
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads', express.static(path.join(__dirname, 'Uploads')));

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    process.exit(1);
  }
  console.log('MySQL Connected');
});

// Pass db to routes
app.use('/api/auth', authRoutes(db));
app.use('/api', programsRoutes(db));
app.use('/api', studentsRoutes(db));
app.use('/api', jobsRoutes(db));
app.use('/api', institutesRoutes(db));
app.use('/api', paymentsRoutes(db));
app.use('/api', institueDetailsRoutes(db));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));