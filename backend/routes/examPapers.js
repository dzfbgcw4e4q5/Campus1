const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const fileUpload = require('express-fileupload');

module.exports = (db) => {
  // Add file upload middleware

  
  router.use(fileUpload());
  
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

  // Ensure exam_papers table exists with new columns
  db.query(`
    CREATE TABLE IF NOT EXISTS exam_papers (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      colg_id VARCHAR(50) NOT NULL,
      course_id VARCHAR(50) NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      file_name VARCHAR(255) NOT NULL,
      file_data LONGBLOB NULL,
      file_mime VARCHAR(100) NULL,
      json_content JSON NULL,
      content_type ENUM('document', 'json') NOT NULL DEFAULT 'document',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `, (err) => {
    if (err) console.error('Failed to ensure exam_papers table:', err);
  });

  // Create exam_results table if it doesn't exist
  db.query(`
    CREATE TABLE IF NOT EXISTS exam_results (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      exam_id INT UNSIGNED NOT NULL,
      user_id INT UNSIGNED NOT NULL,
      course_id VARCHAR(50) NOT NULL,
      score DECIMAL(5,2) NOT NULL,
      total_questions INT NOT NULL,
      correct_answers INT NOT NULL,
      started_at TIMESTAMP NULL,
      completed_at TIMESTAMP NULL,
      answers JSON NULL,
      PRIMARY KEY (id),
      FOREIGN KEY (exam_id) REFERENCES exam_papers(id) ON DELETE CASCADE,
      INDEX (user_id),
      INDEX (course_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `, (err) => {
    if (err) console.error('Failed to ensure exam_results table:', err);
  });

  // Get all exam papers for a college (metadata only)
  router.get('/', (req, res) => {
    const { colg_id } = req.query;
    
    if (!colg_id) {
      return res.status(400).json({ error: 'College ID is required' });
    }
    
    const query = `
      SELECT id, title, description, file_name, content_type, course_id, created_at, updated_at 
      FROM exam_papers 
      WHERE colg_id = ? 
      ORDER BY created_at DESC
    `;
    
    db.query(query, [colg_id], (err, results) => {
      if (err) {
        console.error('Error fetching exam papers:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      res.json(results);
    });
  });

  // Upload a new exam paper
// Upload a new exam paper
// Upload a new exam paper
router.post('/', async (req, res) => {
  console.log("Upload request received");
  
  try {
    let title, description, colg_id, course_id, fileBuffer, fileName, fileMime;
    
    // Check if we have files uploaded via FormData
    if (req.files && req.files.file) {
      const file = req.files.file;
      title = req.body.title;
      description = req.body.description;
      colg_id = req.body.colg_id;
      course_id = req.body.course_id;
      fileName = file.name;
      fileMime = file.mimetype;
      fileBuffer = file.data;
    } 
    // Check if we have base64 encoded file data
    else if (req.body.file_data) {
      title = req.body.title;
      description = req.body.description;
      colg_id = req.body.colg_id;
      course_id = req.body.course_id;
      fileName = req.body.file_name;
      fileMime = req.body.file_mime;
      
      // Remove data URL prefix if present
      const base64Data = req.body.file_data.replace(/^data:.*?;base64,/, '');
      fileBuffer = Buffer.from(base64Data, 'base64');
    } 
    else {
      return res.status(400).json({ error: 'No file data provided' });
    }
    
    console.log("Received data:", { title, description, colg_id, course_id, fileName });
    
    if (!title || !colg_id || !course_id) {
      return res.status(400).json({ error: 'Title, college ID, and course ID are required' });
    }
    
    // Determine content type based on file extension
    let contentType = 'document';
    let jsonContent = null;
    let fileData = null;
    
    if (fileName && fileName.toLowerCase().endsWith('.json')) {
      contentType = 'json';
      try {
        // Parse the JSON content from the buffer
        const jsonString = fileBuffer.toString('utf8');
        const parsedJson = JSON.parse(jsonString);
        
        // Stringify the JSON for database storage
        jsonContent = JSON.stringify(parsedJson);
        console.log("JSON content parsed and stringified successfully");
      } catch (parseErr) {
        console.error('Error parsing JSON file:', parseErr);
        return res.status(400).json({ error: 'Invalid JSON file' });
      }
    } else {
      // For non-JSON files, store the binary data
      fileData = fileBuffer;
    }
    
    const query = `
      INSERT INTO exam_papers 
      (colg_id, course_id, title, description, file_name, file_data, file_mime, content_type, json_content)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      colg_id,
      course_id,
      title,
      description || null,
      fileName,
      fileData, // This will be NULL for JSON files
      fileMime || 'application/octet-stream',
      contentType,
      jsonContent // This will be the stringified JSON for JSON files, NULL otherwise
    ];
    
    console.log("Executing query with values:", values);
    
    db.query(query, values, (err, result) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error: ' + err.message });
      }
      
      console.log("Exam paper uploaded successfully with ID:", result.insertId);
      res.status(201).json({ 
        id: result.insertId,
        message: 'Exam paper uploaded successfully'
      });
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed: ' + error.message });
  }
});

  // Get exam papers by college ID
  router.get('/college/:colgId', (req, res) => {
    const { colgId } = req.params;
    
    const query = `
      SELECT id, title, description, file_name, content_type, course_id, created_at 
      FROM exam_papers 
      WHERE colg_id = ? 
      ORDER BY created_at DESC
    `;
    
    db.query(query, [colgId], (err, results) => {
      if (err) {
        console.error('Error fetching exam papers by college:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      res.json(results);
    });
  });

  // Get exam papers by course ID
  router.get('/course/:courseId', (req, res) => {
    const { courseId } = req.params;
    
    const query = `
      SELECT id, title, description, file_name, content_type, created_at 
      FROM exam_papers 
      WHERE course_id = ? 
      ORDER BY created_at DESC
    `;
    
    db.query(query, [courseId], (err, results) => {
      if (err) {
        console.error('Error fetching exam papers by course:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      res.json(results);
    });
  });

  // Get exam paper details by ID
  router.get('/:id', (req, res) => {
    const { id } = req.params;
    
    db.query(
      'SELECT * FROM exam_papers WHERE id = ?', 
      [id], 
      (err, results) => {
        if (err) {
          console.error('Error fetching exam paper:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          return res.status(404).json({ error: 'Exam paper not found' });
        }
        
        const paper = results[0];
        
        // For JSON content, handle it properly
        if (paper.content_type === 'json' && paper.json_content) {
          // If json_content is a Buffer, convert to string
          if (Buffer.isBuffer(paper.json_content)) {
            try {
              paper.json_content = JSON.parse(paper.json_content.toString('utf8'));
            } catch (parseErr) {
              console.error('Error parsing JSON content from Buffer:', parseErr);
              paper.json_content = null;
            }
          } else if (typeof paper.json_content === 'string') {
            try {
              paper.json_content = JSON.parse(paper.json_content);
            } catch (parseErr) {
              console.error('Error parsing JSON content from string:', parseErr);
              paper.json_content = null;
            }
          }
          // If it's already an object, leave it as is
        }
        
        res.json(paper);
      }
    );
  });

  // Download exam paper
  router.get('/download/:id', (req, res) => {
    const { id } = req.params;
    
    db.query(
      'SELECT file_name, file_data, file_mime, json_content, content_type FROM exam_papers WHERE id = ?', 
      [id], 
      (err, results) => {
        if (err) {
          console.error('Error fetching exam paper:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          return res.status(404).json({ error: 'Exam paper not found' });
        }
        
        const paper = results[0];
        
        if (paper.content_type === 'document') {
          // For documents, send the BLOB data
          res.setHeader('Content-Type', paper.file_mime);
          res.setHeader('Content-Disposition', `attachment; filename="${paper.file_name}"`);
          res.send(paper.file_data);
        } else {
          // For JSON files, create a JSON file from the structured data
          let jsonData = paper.json_content;
          
          // Handle different types of json_content
          if (Buffer.isBuffer(jsonData)) {
            jsonData = jsonData.toString('utf8');
          }
          
          // If it's already an object, stringify it
          if (typeof jsonData === 'object') {
            jsonData = JSON.stringify(jsonData, null, 2);
          }
          
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Content-Disposition', `attachment; filename="${paper.file_name}"`);
          res.send(jsonData);
        }
      }
    );
  });

  // Save exam results
  router.post('/results', async (req, res) => {
    console.log("Received exam result submission:", req.body);
    
    const { exam_id, user_id, course_id, score, total_questions, correct_answers, answers } = req.body;
    
    if (!exam_id || !user_id || !course_id || score === undefined || !total_questions || correct_answers === undefined) {
      console.error("Missing required fields:", { exam_id, user_id, course_id, score, total_questions, correct_answers });
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Check if user has already taken this exam
    const checkQuery = `
      SELECT id FROM exam_results 
      WHERE exam_id = ? AND user_id = ?
    `;
    
    db.query(checkQuery, [exam_id, user_id], (checkErr, checkResults) => {
      if (checkErr) {
        console.error('Error checking existing exam results:', checkErr);
        return res.status(500).json({ error: 'Server error while checking existing results' });
      }
      
      if (checkResults.length > 0) {
        console.log("User has already taken this exam");
        return res.status(400).json({ error: 'You have already taken this exam' });
      }
      
      // Proceed with saving the exam result
      const query = `
        INSERT INTO exam_results 
        (exam_id, user_id, course_id, score, total_questions, correct_answers, answers, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
      `;
      
      const values = [
        exam_id,
        user_id,
        course_id,
        score,
        total_questions,
        correct_answers,
        JSON.stringify(answers)
      ];
      
      console.log("Executing query with values:", values);
      
      db.query(query, values, (err, result) => {
        if (err) {
          console.error('Error saving exam result:', err);
          return res.status(500).json({ error: 'Server error', details: err.message });
        }
        
        console.log("Exam result saved successfully:", result);
        
        // Update the enroll table to mark the course as completed
        const updateQuery = `
          UPDATE enroll 
          SET course_completed = 1 
          WHERE course_id = ? AND id IN (
            SELECT id FROM students WHERE id = ?
          )
        `;
        
        db.query(updateQuery, [course_id, user_id], (updateErr) => {
          if (updateErr) {
            console.error('Error updating enroll table:', updateErr);
          } else {
            console.log("Enroll table updated successfully");
          }
        });
        
        res.status(201).json({ 
          id: result.insertId,
          message: 'Exam result saved successfully'
        });
      });
    });
  });

  // Get exam results for a user
// Get exam results for a specific user
router.get('/exam-results', (req, res) => {
  const { user_id } = req.query;
  
  if (!user_id) {
    return res.status(400).json({ error: 'User ID is required' });
  }
  
  console.log('Fetching exam results for user:', user_id);
  
  // Updated query to handle cases where course_name might not exist
  const query = `
    SELECT 
      er.*, 
      ep.title as exam_title, 
      ep.course_id,
      c.name as course_name,
      ep.description as exam_description
    FROM exam_results er
    LEFT JOIN exam_papers ep ON er.exam_id = ep.id
    LEFT JOIN courses c ON ep.course_id = c.course_id
    WHERE er.user_id = ?
    ORDER BY er.completed_at DESC
  `;
  
  db.query(query, [user_id], (err, results) => {
    if (err) {
      console.error('Error fetching exam results:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    
    console.log(`Found ${results.length} exam results for user ${user_id}`);
    
    // Format the results for better frontend consumption
    const formattedResults = results.map(result => ({
      id: result.id,
      exam_id: result.exam_id,
      user_id: result.user_id,
      course_id: result.course_id,
      course_name: result.course_name,
      exam_title: result.exam_title || `Exam ${result.exam_id}`,
      exam_description: result.exam_description,
      score: parseFloat(result.score),
      total_questions: result.total_questions,
      correct_answers: result.correct_answers,
      percentage: result.total_questions > 0 
        ? ((parseFloat(result.score) / result.total_questions) * 100).toFixed(2)
        : 0,
      completed_at: result.completed_at,
      status: parseFloat(result.score) >= 60 ? 'Passed' : 'Failed'
    }));
    
    res.json(formattedResults);
  });
});

  // Check if user has already taken an exam
  router.get('/check-exam-status', (req, res) => {
    const { exam_id, user_id } = req.query;
    
    if (!exam_id || !user_id) {
      return res.status(400).json({ error: 'Exam ID and User ID are required' });
    }
    
    const query = `
      SELECT COUNT(*) as count 
      FROM exam_results 
      WHERE exam_id = ? AND user_id = ?
    `;
    
    db.query(query, [exam_id, user_id], (err, results) => {
      if (err) {
        console.error('Error checking exam status:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      const count = results[0].count;
      res.json({ alreadyTaken: count > 0 });
    });
  });

  // Delete an exam paper
  router.delete('/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('DELETE FROM exam_papers WHERE id = ?', [id], (err, result) => {
      if (err) {
        console.error('Error deleting exam paper:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Exam paper not found' });
      }
      
      res.json({ message: 'Exam paper deleted successfully' });
    });
  });

  return router;
};