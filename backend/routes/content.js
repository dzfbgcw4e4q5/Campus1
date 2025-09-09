const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const jwt = require('jsonwebtoken'); // Add this import

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    // Accept PDFs, documents, images, and videos
    if (file.mimetype.startsWith('application/') || 
        file.mimetype.startsWith('image/') || 
        file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
});

module.exports = (db) => {
  // Enable CORS for all routes
  router.use(cors());
  
  // Helper function to verify JWT token
  const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ msg: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({ msg: 'Invalid token' });
      }
      req.user = decoded;
      next();
    });
  };

  // Get all courses that the user has paid for
  router.get('/user/courses', verifyToken, (req, res) => {
    const userEmail = req.user.email;
    
    const query = `
      SELECT e.course_id, p.course, p.course_name, p.duration_value, p.duration_unit, p.specialization
      FROM enroll e
      JOIN programs p ON e.course_id = p.id
      WHERE e.email = ? AND e.paid_status = 'paid'
    `;
    
    db.query(query, [userEmail], (err, results) => {
      if (err) {
        console.error('Error fetching paid courses:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(results);
    });
  });

  // Get course content (videos, documents, materials) grouped by semester
  router.get('/user/courses/:courseId/content', verifyToken, (req, res) => {
    const userEmail = req.user.email;
    const courseId = req.params.courseId;
    
    // First verify the user has paid for this course
    const verifyQuery = `
      SELECT e.colg_id, p.course, p.specialization
      FROM enroll e
      JOIN programs p ON e.course_id = p.id
      WHERE e.email = ? AND e.course_id = ? AND e.paid_status = 'paid'
    `;
    
    db.query(verifyQuery, [userEmail, courseId], (err, results) => {
      if (err) {
        console.error('Error verifying course enrollment:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      if (results.length === 0) {
        return res.status(403).json({ msg: 'Not enrolled in this course or payment not completed' });
      }
      
      const { colg_id, course, specialization } = results[0];
      
      // Get all content grouped by semester
      const contentQuery = `
        SELECT 'video' as type, id, title, url, description, semester, NULL as file_name, NULL as file_path, NULL as file_size
        FROM videos 
        WHERE college_id = ? AND course = ? AND specialization = ?
        UNION ALL
        SELECT 'document' as type, id, title, description as url, description, semester, file_name, file_path, file_size
        FROM documents 
        WHERE college_id = ? AND course = ? AND specialization = ?
        UNION ALL
        SELECT 'material' as type, id, title, description as url, description, semester, file_name, file_path, file_size
        FROM materials 
        WHERE college_id = ? AND course = ? AND specialization = ?
        ORDER BY semester, type, title
      `;
      
      db.query(contentQuery, [colg_id, course, specialization, colg_id, course, specialization, colg_id, course, specialization], (err, contentResults) => {
        if (err) {
          console.error('Error fetching course content:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        // Group content by semester
        const contentBySemester = {};
        contentResults.forEach(item => {
          const semester = item.semester || 'Semester 1';
          if (!contentBySemester[semester]) {
            contentBySemester[semester] = {
              videos: [],
              documents: [],
              materials: []
            };
          }
          
          if (item.type === 'video') {
            contentBySemester[semester].videos.push({
              id: item.id,
              title: item.title,
              url: item.url,
              description: item.description
            });
          } else if (item.type === 'document') {
            contentBySemester[semester].documents.push({
              id: item.id,
              title: item.title,
              description: item.description,
              file_name: item.file_name,
              file_path: item.file_path,
              file_size: item.file_size
            });
          } else if (item.type === 'material') {
            contentBySemester[semester].materials.push({
              id: item.id,
              title: item.title,
              description: item.description,
              file_name: item.file_name,
              file_path: item.file_path,
              file_size: item.file_size
            });
          }
        });
        
        res.json(contentBySemester);
      });
    });
  });

  // Get all courses for a college (admin)
  router.get('/admin/courses', (req, res) => {
    const { colg_id } = req.query;
    if (!colg_id) {
      return res.status(400).json({ msg: 'College ID is required' });
    }
    
    const query = 'SELECT DISTINCT course FROM programs WHERE colg_id = ? AND status = "Active"';
    db.query(query, [colg_id], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.course));
    });
  });
  
  // Get all specializations for a course in a college (admin)
  router.get('/admin/specializations', (req, res) => {
    const { colg_id, course } = req.query;
    if (!colg_id || !course) {
      return res.status(400).json({ msg: 'College ID and course are required' });
    }
    
    const query = 'SELECT DISTINCT specialization FROM programs WHERE colg_id = ? AND course = ? AND status = "Active"';
    db.query(query, [colg_id, course], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.specialization));
    });
  });
  
  // Video CRUD operations
  router.get('/videos', (req, res) => {
    const { colg_id, course, specialization, search, sort } = req.query;
    let query = 'SELECT * FROM videos WHERE 1=1';
    const params = [];
    
    if (colg_id) {
      query += ' AND college_id = ?';
      params.push(colg_id);
    }
    if (course) {
      query += ' AND course = ?';
      params.push(course);
    }
    if (specialization) {
      query += ' AND specialization = ?';
      params.push(specialization);
    }
    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    // Sorting
    if (sort === 'oldest') {
      query += ' ORDER BY created_at ASC';
    } else if (sort === 'title-asc') {
      query += ' ORDER BY title ASC';
    } else if (sort === 'title-desc') {
      query += ' ORDER BY title DESC';
    } else {
      query += ' ORDER BY created_at DESC'; // newest first
    }
    
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results);
    });
  });
  
  router.post('/videos', (req, res) => {
    console.log('POST /videos endpoint called');
    console.log('Request body:', req.body);
    
    const { title, url, description, college_id, course, specialization, semester } = req.body;
    
    if (!title || !url || !college_id || !course || !specialization || !semester) {
      console.log('Missing required fields');
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }
    
    const query = `
      INSERT INTO videos (title, url, description, college_id, course, specialization, semester, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    
    const values = [title, url, description, college_id, course, specialization, semester];
    console.log('Query values:', values);
    
    db.query(query, values, (err, result) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      console.log('Insert result:', result);
      res.status(201).json({ id: result.insertId, ...req.body });
    });
  });
  
  router.put('/videos/:id', (req, res) => {
    const { id } = req.params;
    const { title, url, description, semester } = req.body;
    
    const query = `
      UPDATE videos 
      SET title = ?, url = ?, description = ?, semester = ?, updated_at = NOW()
      WHERE id = ?
    `;
    
    db.query(query, [title, url, description, semester, id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Video not found' });
      res.json({ msg: 'Video updated successfully' });
    });
  });
  
  router.delete('/videos/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('DELETE FROM videos WHERE id = ?', [id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Video not found' });
      res.json({ msg: 'Video deleted successfully' });
    });
  });
  
  // Document CRUD operations
  router.get('/documents', (req, res) => {
    const { colg_id, course, specialization, search, sort } = req.query;
    let query = 'SELECT * FROM documents WHERE 1=1';
    const params = [];
    
    if (colg_id) {
      query += ' AND college_id = ?';
      params.push(colg_id);
    }
    if (course) {
      query += ' AND course = ?';
      params.push(course);
    }
    if (specialization) {
      query += ' AND specialization = ?';
      params.push(specialization);
    }
    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    // Sorting
    if (sort === 'oldest') {
      query += ' ORDER BY created_at ASC';
    } else if (sort === 'title-asc') {
      query += ' ORDER BY title ASC';
    } else if (sort === 'title-desc') {
      query += ' ORDER BY title DESC';
    } else {
      query += ' ORDER BY created_at DESC'; // newest first
    }
    
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results);
    });
  });
  
  router.post('/documents', upload.single('file'), (req, res) => {
    console.log('POST /documents endpoint called');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    
    const { title, description, college_id, course, specialization, semester } = req.body;
    
    if (!title || !req.file || !college_id || !course || !specialization || !semester) {
      console.log('Missing required fields');
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }
    
    const query = `
      INSERT INTO documents (title, description, file_name, file_path, file_size, college_id, course, specialization, semester, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    
    const documentData = [
      title,
      description,
      req.file.originalname,
      req.file.path,
      `${(req.file.size / (1024 * 1024)).toFixed(1)} MB`,
      college_id,
      course,
      specialization,
      semester
    ];
    
    console.log('Document data:', documentData);
    
    db.query(query, documentData, (err, result) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      console.log('Insert result:', result);
      res.status(201).json({ id: result.insertId, ...req.body, file: req.file });
    });
  });
  
  router.put('/documents/:id', upload.single('file'), (req, res) => {
    const { id } = req.params;
    const { title, description, semester } = req.body;
    
    // If a new file is uploaded, update file info as well
    if (req.file) {
      const query = `
        UPDATE documents 
        SET title = ?, description = ?, file_name = ?, file_path = ?, file_size = ?, semester = ?, updated_at = NOW()
        WHERE id = ?
      `;
      
      const documentData = [
        title,
        description,
        req.file.originalname,
        req.file.path,
        `${(req.file.size / (1024 * 1024)).toFixed(1)} MB`,
        semester,
        id
      ];
      
      db.query(query, documentData, (err, result) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        if (result.affectedRows === 0) return res.status(404).json({ msg: 'Document not found' });
        res.json({ msg: 'Document updated successfully' });
      });
    } else {
      const query = `
        UPDATE documents 
        SET title = ?, description = ?, semester = ?, updated_at = NOW()
        WHERE id = ?
      `;
      
      db.query(query, [title, description, semester, id], (err, result) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        if (result.affectedRows === 0) return res.status(404).json({ msg: 'Document not found' });
        res.json({ msg: 'Document updated successfully' });
      });
    }
  });
  
  router.delete('/documents/:id', (req, res) => {
    const { id } = req.params;
    
    // First get the file path to delete the file
    db.query('SELECT file_path FROM documents WHERE id = ?', [id], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (results.length === 0) return res.status(404).json({ msg: 'Document not found' });
      
      const filePath = results[0].file_path;
      
      // Delete the file from filesystem
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) console.error('Error deleting file:', unlinkErr);
      });
      
      // Delete the record from database
      db.query('DELETE FROM documents WHERE id = ?', [id], (deleteErr, result) => {
        if (deleteErr) return res.status(500).json({ msg: 'Server error' });
        res.json({ msg: 'Document deleted successfully' });
      });
    });
  });
  
  // Material CRUD operations (similar to documents)
  router.get('/materials', (req, res) => {
    const { colg_id, course, specialization, search, sort } = req.query;
    let query = 'SELECT * FROM materials WHERE 1=1';
    const params = [];
    
    if (colg_id) {
      query += ' AND college_id = ?';
      params.push(colg_id);
    }
    if (course) {
      query += ' AND course = ?';
      params.push(course);
    }
    if (specialization) {
      query += ' AND specialization = ?';
      params.push(specialization);
    }
    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    // Sorting
    if (sort === 'oldest') {
      query += ' ORDER BY created_at ASC';
    } else if (sort === 'title-asc') {
      query += ' ORDER BY title ASC';
    } else if (sort === 'title-desc') {
      query += ' ORDER BY title DESC';
    } else {
      query += ' ORDER BY created_at DESC'; // newest first
    }
    
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results);
    });
  });
  
  router.post('/materials', upload.single('file'), (req, res) => {
    console.log('POST /materials endpoint called');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    
    const { title, description, college_id, course, specialization, semester } = req.body;
    
    if (!title || !req.file || !college_id || !course || !specialization || !semester) {
      console.log('Missing required fields');
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }
    
    const query = `
      INSERT INTO materials (title, description, file_name, file_path, file_size, college_id, course, specialization, semester, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    
    const materialData = [
      title,
      description,
      req.file.originalname,
      req.file.path,
      `${(req.file.size / (1024 * 1024)).toFixed(1)} MB`,
      college_id,
      course,
      specialization,
      semester
    ];
    
    console.log('Material data:', materialData);
    
    db.query(query, materialData, (err, result) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      console.log('Insert result:', result);
      res.status(201).json({ id: result.insertId, ...req.body, file: req.file });
    });
  });
  
  router.put('/materials/:id', upload.single('file'), (req, res) => {
    const { id } = req.params;
    const { title, description, semester } = req.body;
    
    // If a new file is uploaded, update file info as well
    if (req.file) {
      const query = `
        UPDATE materials 
        SET title = ?, description = ?, file_name = ?, file_path = ?, file_size = ?, semester = ?, updated_at = NOW()
        WHERE id = ?
      `;
      
      const materialData = [
        title,
        description,
        req.file.originalname,
        req.file.path,
        `${(req.file.size / (1024 * 1024)).toFixed(1)} MB`,
        semester,
        id
      ];
      
      db.query(query, materialData, (err, result) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        if (result.affectedRows === 0) return res.status(404).json({ msg: 'Material not found' });
        res.json({ msg: 'Material updated successfully' });
      });
    } else {
      const query = `
        UPDATE materials 
        SET title = ?, description = ?, semester = ?, updated_at = NOW()
        WHERE id = ?
      `;
      
      db.query(query, [title, description, semester, id], (err, result) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        if (result.affectedRows === 0) return res.status(404).json({ msg: 'Material not found' });
        res.json({ msg: 'Material updated successfully' });
      });
    }
  });
  
  router.delete('/materials/:id', (req, res) => {
    const { id } = req.params;
    
    // First get the file path to delete the file
    db.query('SELECT file_path FROM materials WHERE id = ?', [id], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (results.length === 0) return res.status(404).json({ msg: 'Material not found' });
      
      const filePath = results[0].file_path;
      
      // Delete the file from filesystem
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) console.error('Error deleting file:', unlinkErr);
      });
      
      // Delete the record from database
      db.query('DELETE FROM materials WHERE id = ?', [id], (deleteErr, result) => {
        if (deleteErr) return res.status(500).json({ msg: 'Server error' });
        res.json({ msg: 'Material deleted successfully' });
      });
    });
  });
  
  return router;
};