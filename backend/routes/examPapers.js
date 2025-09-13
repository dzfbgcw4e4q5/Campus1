// routes/exam-papers.js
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
      email VARCHAR(255) NULL,
      score DECIMAL(5,2) NULL,
      total_questions INT NULL,
      correct_answers INT NULL,
      started_at TIMESTAMP NULL,
      completed_at TIMESTAMP NULL,
      status ENUM('in_progress', 'completed', 'failed') NOT NULL DEFAULT 'in_progress',
      answers JSON NULL,
      PRIMARY KEY (id),
      FOREIGN KEY (exam_id) REFERENCES exam_papers(id) ON DELETE CASCADE,
      INDEX (user_id),
      INDEX (course_id),
      INDEX (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `, (err) => {
    if (err) console.error('Failed to ensure exam_results table:', err);
  });
  
  // Check if status column exists and add it if it doesn't
  db.query(`
    SELECT COLUMN_NAME 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'exam_results' 
    AND COLUMN_NAME = 'status'
  `, (err, results) => {
    if (err) {
      console.error('Error checking for status column:', err);
      return;
    }
    
    if (results.length === 0) {
      // Column doesn't exist, add it
      db.query(`
        ALTER TABLE exam_results 
        ADD COLUMN status ENUM('in_progress', 'completed', 'failed') NOT NULL DEFAULT 'in_progress'
      `, (alterErr) => {
        if (alterErr) {
          console.error('Error adding status column to exam_results:', alterErr);
        } else {
          console.log('Status column added to exam_results table');
        }
      });
    } else {
      console.log('Status column already exists in exam_results table');
    }
  });
  
  // Check if email column exists and add it if it doesn't
  db.query(`
    SELECT COLUMN_NAME 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'exam_results' 
    AND COLUMN_NAME = 'email'
  `, (err, results) => {
    if (err) {
      console.error('Error checking for email column:', err);
      return;
    }
    
    if (results.length === 0) {
      // Column doesn't exist, add it
      db.query(`
        ALTER TABLE exam_results 
        ADD COLUMN email VARCHAR(255) NULL
      `, (alterErr) => {
        if (alterErr) {
          console.error('Error adding email column to exam_results:', alterErr);
        } else {
          console.log('Email column added to exam_results table');
        }
      });
    } else {
      console.log('Email column already exists in exam_results table');
    }
  });
  
  // Make score, total_questions, and correct_answers columns nullable
  db.query(`
    SELECT COLUMN_NAME 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'exam_results' 
    AND COLUMN_NAME IN ('score', 'total_questions', 'correct_answers')
    AND IS_NULLABLE = 'NO'
  `, (err, results) => {
    if (err) {
      console.error('Error checking for nullable columns:', err);
      return;
    }
    
    if (results.length > 0) {
      // Make columns nullable
      const columnsToModify = results.map(col => col.COLUMN_NAME);
      
      columnsToModify.forEach(columnName => {
        db.query(`
          ALTER TABLE exam_results 
          MODIFY COLUMN ${columnName} ${columnName === 'score' ? 'DECIMAL(5,2)' : 'INT'} NULL
        `, (alterErr) => {
          if (alterErr) {
            console.error(`Error making ${columnName} nullable:`, alterErr);
          } else {
            console.log(`${columnName} column made nullable`);
          }
        });
      });
    } else {
      console.log('All required columns are already nullable');
    }
  });
  
  // Get all exam papers for a college (metadata only)
  router.get('/', (req, res) => {
    const { colg_id, user_id } = req.query;
    
    if (!colg_id) {
      return res.status(400).json({ error: 'College ID is required' });
    }
    
    let query = `
      SELECT ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.course_id, ep.created_at, ep.updated_at 
      FROM exam_papers ep 
      WHERE ep.colg_id = ? 
      ORDER BY ep.created_at DESC
    `;
    
    let queryParams = [colg_id];
    
    // If user_id is provided, include exam taken status
    if (user_id) {
      query = `
        SELECT 
          ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.course_id, ep.created_at, ep.updated_at,
          EXISTS (
            SELECT 1 FROM exam_results 
            WHERE exam_id = ep.id AND user_id = ?
          ) as is_taken
        FROM exam_papers ep 
        WHERE ep.colg_id = ? 
        ORDER BY ep.created_at DESC
      `;
      queryParams = [user_id, colg_id];
    }
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Error fetching exam papers:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      console.log(`Exam papers for college ${colg_id}:`, results);
      res.json(results);
    });
  });
  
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
  
  // Get exam papers by college ID - UPDATED to check if exam is taken
  router.get('/college/:colgId', (req, res) => {
    const { colgId } = req.params;
    const { user_id } = req.query;
    
    let query = `
      SELECT id, title, description, file_name, content_type, course_id, created_at 
      FROM exam_papers 
      WHERE colg_id = ? 
      ORDER BY created_at DESC
    `;
    
    let queryParams = [colgId];
    
    // If user_id is provided, include exam taken status
    if (user_id) {
      query = `
        SELECT 
          ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.course_id, ep.created_at,
          EXISTS (
            SELECT 1 FROM exam_results 
            WHERE exam_id = ep.id AND user_id = ?
          ) as is_taken
        FROM exam_papers ep 
        WHERE ep.colg_id = ? 
        ORDER BY ep.created_at DESC
      `;
      queryParams = [user_id, colgId];
    }
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Error fetching exam papers by college:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      console.log(`Exam papers for college ${colgId}:`, results);
      res.json(results);
    });
  });
  
  // Get exam papers by course ID - UPDATED to check if exam is taken
  router.get('/course/:courseId', (req, res) => {
    const { courseId } = req.params;
    const { user_id } = req.query;
    
    let query = `
      SELECT ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.created_at 
      FROM exam_papers ep 
      WHERE ep.course_id = ? 
      ORDER BY ep.created_at DESC
    `;
    
    let queryParams = [courseId];
    
    // If user_id is provided, include exam taken status
    if (user_id) {
      query = `
        SELECT 
          ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.created_at,
          EXISTS (
            SELECT 1 FROM exam_results 
            WHERE exam_id = ep.id AND user_id = ?
          ) as is_taken
        FROM exam_papers ep 
        WHERE ep.course_id = ? 
        ORDER BY ep.created_at DESC
      `;
      queryParams = [user_id, courseId];
    }
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Error fetching exam papers by course:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      console.log(`Exam papers for course ${courseId}:`, results);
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
  
  // Start an exam - create an in-progress record
  router.post('/start-exam', verifyToken, (req, res) => {
    const { exam_id, user_id, course_id } = req.body;
    
    if (!exam_id || !user_id || !course_id) {
      return res.status(400).json({ error: 'Exam ID, User ID, and Course ID are required' });
    }
    
    // Check if user already has any record for this exam
    db.query(
      'SELECT id FROM exam_results WHERE exam_id = ? AND user_id = ?',
      [exam_id, user_id],
      (err, results) => {
        if (err) {
          console.error('Error checking existing exam record:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length > 0) {
          return res.status(400).json({ error: 'Exam already taken' });
        }
        
        // Create a new in-progress record
        db.query(
          'INSERT INTO exam_results (exam_id, user_id, course_id, status, started_at) VALUES (?, ?, ?, ?, NOW())',
          [exam_id, user_id, course_id, 'in_progress'],
          (err, result) => {
            if (err) {
              console.error('Error creating exam record:', err);
              return res.status(500).json({ error: 'Server error' });
            }
            
            res.status(201).json({ 
              id: result.insertId,
              message: 'Exam started successfully'
            });
          }
        );
      }
    );
  });
  
  // Save exam results
  router.post('/results', async (req, res) => {
    console.log("Received exam result submission:", req.body);
    
    const { exam_id, user_id, course_id, email, score, total_questions, correct_answers, answers } = req.body;
    
    if (!exam_id || !user_id || !course_id || !email || score === undefined || !total_questions || correct_answers === undefined) {
      console.error("Missing required fields:", { exam_id, user_id, course_id, email, score, total_questions, correct_answers });
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Check if user has an in-progress exam
    db.query(
      'SELECT id FROM exam_results WHERE exam_id = ? AND user_id = ? AND status = "in_progress"',
      [exam_id, user_id],
      (err, results) => {
        if (err) {
          console.error('Error checking in-progress exam:', err);
          return res.status(500).json({ error: 'Server error while checking in-progress exam' });
        }
        
        if (results.length === 0) {
          console.log("No in-progress exam found for user");
          return res.status(400).json({ error: 'No in-progress exam found' });
        }
        
        const resultId = results[0].id;
        
        // Determine status based on score
        const status = score >= 60 ? 'completed' : 'failed';
        console.log(`Setting exam status to: ${status} (score: ${score})`);
        
        // Update the existing record
        const query = `
          UPDATE exam_results 
          SET score = ?, total_questions = ?, correct_answers = ?, answers = ?, email = ?, completed_at = NOW(), status = ?
          WHERE id = ?
        `;
        
        const values = [score, total_questions, correct_answers, JSON.stringify(answers), email, status, resultId];
        
        console.log("Executing update query with values:", values);
        
        db.query(query, values, (err, result) => {
          if (err) {
            console.error('Error updating exam result:', err);
            return res.status(500).json({ error: 'Server error', details: err.message });
          }
          
          console.log("Exam result updated successfully:", result);
          
          // Update the enroll table to mark the course as completed if exam passed
          if (status === 'completed') {
            const updateQuery = `
              UPDATE enroll 
              SET course_completed = 1 
              WHERE course_id = ? AND student_id = ?
            `;
            
            db.query(updateQuery, [course_id, user_id], (updateErr) => {
              if (updateErr) {
                console.error('Error updating enroll table:', updateErr);
              } else {
                console.log("Enroll table updated successfully");
              }
            });
          }
          
          res.status(200).json({ 
            id: resultId,
            status: status,
            message: `Exam ${status === 'completed' ? 'completed successfully' : 'failed'}`
          });
        });
      }
    );
  });
  
  // Get exam results for a user by email
  router.get('/exam-results-by-email', (req, res) => {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    console.log('Fetching exam results for email:', email);
    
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
      WHERE er.email = ?
      ORDER BY er.completed_at DESC
    `;
    
    db.query(query, [email], (err, results) => {
      if (err) {
        console.error('Error fetching exam results by email:', err);
        return res.status(500).json({ error: 'Database error: ' + err.message });
      }
      
      console.log(`Found ${results.length} exam results for email ${email}`);
      
      // Format the results for better frontend consumption
      const formattedResults = results.map(result => ({
        id: result.id,
        exam_id: result.exam_id,
        user_id: result.user_id,
        course_id: result.course_id,
        course_name: result.course_name,
        exam_title: result.exam_title || `Exam ${result.exam_id}`,
        exam_description: result.exam_description,
        score: result.score ? parseFloat(result.score) : null,
        total_questions: result.total_questions,
        correct_answers: result.correct_answers,
        percentage: result.total_questions > 0 && result.score 
          ? ((parseFloat(result.score) / result.total_questions) * 100).toFixed(2)
          : 0,
        completed_at: result.completed_at,
        status: result.status
      }));
      
      res.json(formattedResults);
    });
  });
  
  // Get exam results for a user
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
        score: result.score ? parseFloat(result.score) : null,
        total_questions: result.total_questions,
        correct_answers: result.correct_answers,
        percentage: result.total_questions > 0 && result.score 
          ? ((parseFloat(result.score) / result.total_questions) * 100).toFixed(2)
          : 0,
        completed_at: result.completed_at,
        status: result.status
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
      res.json({ 
        taken: count > 0
      });
    });
  });
  
  // Download exam paper
  router.get('/download/:id', (req, res) => {
    const { id } = req.params;
    
    db.query(
      'SELECT file_name, file_data, file_mime FROM exam_papers WHERE id = ?',
      [id],
      (err, results) => {
        if (err) {
          console.error('Error fetching exam paper for download:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          return res.status(404).json({ error: 'Exam paper not found' });
        }
        
        const paper = results[0];
        
        if (!paper.file_data) {
          return res.status(404).json({ error: 'File data not available' });
        }
        
        res.setHeader('Content-Type', paper.file_mime || 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${paper.file_name}"`);
        res.send(paper.file_data);
      }
    );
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

    // Add this route before 'return router;'
  // GET /api/certifications?email=...
  router.get('/certifications', (req, res) => {
    const { email } = req.query;
    if (!email) return res.status(400).json({ msg: 'Email is required' });
    db.query(
      'SELECT * FROM enroll WHERE email = ? AND course_completed = 1',
      [email],
      (err, results) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.json(results);
      }
    );
  });
  
  return router;
};