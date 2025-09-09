const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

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
  
  // Get all courses for a college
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
  
  // Get all specializations for a course in a college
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
    
    const { title, url, description, college_id, course, specialization } = req.body;
    
    if (!title || !url || !college_id || !course || !specialization) {
      console.log('Missing required fields');
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }
    
    const query = `
      INSERT INTO videos (title, url, description, college_id, course, specialization, semester, created_at)
      VALUES (?, ?, ?, ?, ?, ?, "Semester 1", NOW())
    `;
    
    const values = [title, url, description, college_id, course, specialization];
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
    const { title, url, description } = req.body;
    
    const query = `
      UPDATE videos 
      SET title = ?, url = ?, description = ?, updated_at = NOW()
      WHERE id = ?
    `;
    
    db.query(query, [title, url, description, id], (err, result) => {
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
    
    const { title, description, college_id, course, specialization } = req.body;
    
    if (!title || !req.file || !college_id || !course || !specialization) {
      console.log('Missing required fields');
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }
    
    const query = `
      INSERT INTO documents (title, description, file_name, file_path, file_size, college_id, course, specialization, semester, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, "Semester 1", NOW())
    `;
    
    const documentData = [
      title,
      description,
      req.file.originalname,
      req.file.path,
      `${(req.file.size / (1024 * 1024)).toFixed(1)} MB`,
      college_id,
      course,
      specialization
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
    const { title, description } = req.body;
    
    // If a new file is uploaded, update file info as well
    if (req.file) {
      const query = `
        UPDATE documents 
        SET title = ?, description = ?, file_name = ?, file_path = ?, file_size = ?, updated_at = NOW()
        WHERE id = ?
      `;
      
      const documentData = [
        title,
        description,
        req.file.originalname,
        req.file.path,
        `${(req.file.size / (1024 * 1024)).toFixed(1)} MB`,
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
        SET title = ?, description = ?, updated_at = NOW()
        WHERE id = ?
      `;
      
      db.query(query, [title, description, id], (err, result) => {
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
    
    const { title, description, college_id, course, specialization } = req.body;
    
    if (!title || !req.file || !college_id || !course || !specialization) {
      console.log('Missing required fields');
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }
    
    const query = `
      INSERT INTO materials (title, description, file_name, file_path, file_size, college_id, course, specialization, semester, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, "Semester 1", NOW())
    `;
    
    const materialData = [
      title,
      description,
      req.file.originalname,
      req.file.path,
      `${(req.file.size / (1024 * 1024)).toFixed(1)} MB`,
      college_id,
      course,
      specialization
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
    const { title, description } = req.body;
    
    // If a new file is uploaded, update file info as well
    if (req.file) {
      const query = `
        UPDATE materials 
        SET title = ?, description = ?, file_name = ?, file_path = ?, file_size = ?, updated_at = NOW()
        WHERE id = ?
      `;
      
      const materialData = [
        title,
        description,
        req.file.originalname,
        req.file.path,
        `${(req.file.size / (1024 * 1024)).toFixed(1)} MB`,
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
        SET title = ?, description = ?, updated_at = NOW()
        WHERE id = ?
      `;
      
      db.query(query, [title, description, id], (err, result) => {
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
  
  // ===== NEW USER PANEL ENDPOINTS =====
  
  // Get videos by course for user panel
  router.get('/user/videos/:courseName', (req, res) => {
    const courseName = req.params.courseName;
    
    if (!courseName) {
      return res.status(400).json({ msg: 'Course name is required' });
    }
    
    // Query to get videos for this course, grouped by semester
    const query = `
      SELECT v.*, p.semester 
      FROM videos v
      JOIN programs p ON v.course = p.course AND v.college_id = p.colg_id
      WHERE v.course = ? AND p.status = 'Active'
      ORDER BY p.semester, v.title
    `;
    
    db.query(query, [courseName], (err, results) => {
      if (err) {
        console.error('Error fetching course videos:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      // Group videos by semester
      const videosBySemester = {};
      results.forEach(video => {
        const semester = video.semester || 'Semester 1';
        if (!videosBySemester[semester]) {
          videosBySemester[semester] = [];
        }
        videosBySemester[semester].push({
          id: video.id,
          title: video.title,
          url: video.url,
          description: video.description,
          duration: video.duration || 'N/A'
        });
      });
      
      res.json(videosBySemester);
    });
  });
  
  // Get documents by course for user panel
  router.get('/user/documents/:courseName', (req, res) => {
    const courseName = req.params.courseName;
    
    if (!courseName) {
      return res.status(400).json({ msg: 'Course name is required' });
    }
    
    // Query to get documents for this course, grouped by semester
    const query = `
      SELECT d.*, p.semester 
      FROM documents d
      JOIN programs p ON d.course = p.course AND d.college_id = p.colg_id
      WHERE d.course = ? AND p.status = 'Active'
      ORDER BY p.semester, d.title
    `;
    
    db.query(query, [courseName], (err, results) => {
      if (err) {
        console.error('Error fetching course documents:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      // Group documents by semester
      const documentsBySemester = {};
      results.forEach(doc => {
        const semester = doc.semester || 'Semester 1';
        if (!documentsBySemester[semester]) {
          documentsBySemester[semester] = [];
        }
        documentsBySemester[semester].push({
          id: doc.id,
          title: doc.title,
          description: doc.description,
          file_name: doc.file_name,
          file_path: doc.file_path,
          file_size: doc.file_size
        });
      });
      
      res.json(documentsBySemester);
    });
  });
  
  // Get materials by course for user panel
  router.get('/user/materials/:courseName', (req, res) => {
    const courseName = req.params.courseName;
    
    if (!courseName) {
      return res.status(400).json({ msg: 'Course name is required' });
    }
    
    // Query to get materials for this course, grouped by semester
    const query = `
      SELECT m.*, p.semester 
      FROM materials m
      JOIN programs p ON m.course = p.course AND m.college_id = p.colg_id
      WHERE m.course = ? AND p.status = 'Active'
      ORDER BY p.semester, m.title
    `;
    
    db.query(query, [courseName], (err, results) => {
      if (err) {
        console.error('Error fetching course materials:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      // Group materials by semester
      const materialsBySemester = {};
      results.forEach(material => {
        const semester = material.semester || 'Semester 1';
        if (!materialsBySemester[semester]) {
          materialsBySemester[semester] = [];
        }
        materialsBySemester[semester].push({
          id: material.id,
          title: material.title,
          description: material.description,
          file_name: material.file_name,
          file_path: material.file_path,
          file_size: material.file_size
        });
      });
      
      res.json(materialsBySemester);
    });
  });
  
  return router;
};