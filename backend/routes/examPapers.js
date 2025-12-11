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
  
  
// Get specializations for a course
  router.get('/specializations/:courseId', (req, res) => {
    const { courseId } = req.params;
    const { colg_id } = req.query;
    
    if (!courseId || !colg_id) {
      return res.status(400).json({ error: 'Course ID and College ID are required' });
    }
    
    db.query(
      'SELECT specialization FROM programs WHERE id = ? AND colg_id = ?',
      [courseId, colg_id],
      (err, results) => {
        if (err) {
          console.error('Error fetching specializations:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          return res.status(404).json({ error: 'Course not found' });
        }
        
        const specializationData = results[0].specialization;
        
        // If specializationData is null, return empty array
        if (!specializationData) {
          return res.json([]);
        }
        
        let specializationsArray = [];
        
        try {
          // Handle different data types
          if (typeof specializationData === 'string') {
            // Check if it's already a JSON string or just a plain string
            if (specializationData.trim().startsWith('[') || specializationData.trim().startsWith('{')) {
              specializationsArray = JSON.parse(specializationData);
            } else {
              // It's a plain string, convert to array with single item
              specializationsArray = [specializationData];
            }
          } else if (Buffer.isBuffer(specializationData)) {
            // Convert Buffer to string first
            const bufferString = specializationData.toString('utf8');
            if (bufferString.trim().startsWith('[') || bufferString.trim().startsWith('{')) {
              specializationsArray = JSON.parse(bufferString);
            } else {
              specializationsArray = [bufferString];
            }
          } else if (Array.isArray(specializationData)) {
            // Already an array
            specializationsArray = specializationData;
          } else if (typeof specializationData === 'object' && specializationData !== null) {
            // Convert object to array of values
            specializationsArray = Object.values(specializationData);
          } else {
            // Any other type, convert to string and put in array
            specializationsArray = [String(specializationData)];
          }
          
          // Ensure we return an array
          if (!Array.isArray(specializationsArray)) {
            specializationsArray = [specializationsArray];
          }
          
          res.json(specializationsArray);
        } catch (parseErr) {
          console.error('Error parsing specialization data:', parseErr);
          console.log('Raw specialization data:', specializationData);
          console.log('Type of specialization data:', typeof specializationData);
          
          // As a fallback, try to return the data as-is in an array
          if (typeof specializationData === 'string') {
            res.json([specializationData]);
          } else {
            res.json([]);
          }
        }
      }
    );
  });

    router.get('/course-id-by-details', (req, res) => {
    const { course_name, specialization, colg_id } = req.query;
    
    if (!course_name || !colg_id) {
      return res.status(400).json({ error: 'Course name and College ID are required' });
    }
    
    let query = 'SELECT id FROM programs WHERE course = ? AND colg_id = ?';
    let queryParams = [course_name, colg_id];
    
    // If specialization is provided, include it in the query
    if (specialization && specialization.trim() !== '') {
      query += ' AND specialization = ?';
      queryParams.push(specialization);
    } else {
      query += ' AND (specialization IS NULL OR specialization = "")';
    }
    
    query += ' LIMIT 1';
    
    db.query(query, queryParams, (err, results) => {
      if (err) {
        console.error('Error fetching course ID:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      if (results.length === 0) {
        // If no exact match found, try to get the first program with this course name
        db.query(
          'SELECT id FROM programs WHERE course = ? AND colg_id = ? LIMIT 1',
          [course_name, colg_id],
          (err, fallbackResults) => {
            if (err) {
              console.error('Error fetching fallback course ID:', err);
              return res.status(500).json({ error: 'Server error' });
            }
            
            if (fallbackResults.length === 0) {
              return res.status(404).json({ error: 'Course not found' });
            }
            
            res.json({ id: fallbackResults[0].id });
          }
        );
      } else {
        res.json({ id: results[0].id });
      }
    });
  });

  
  // Check if status column exists in exam_results table and add it if it doesn't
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
  
  // Check if email column exists in exam_results table and fix it if needed
  db.query(`
    SELECT COLUMN_NAME, DATA_TYPE 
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
    } else if (results[0].DATA_TYPE === 'email') {
      // Column exists but has wrong data type, fix it
      db.query(`
        ALTER TABLE exam_results 
        MODIFY COLUMN email VARCHAR(255) NULL
      `, (alterErr) => {
        if (alterErr) {
          console.error('Error fixing email column type in exam_results:', alterErr);
        } else {
          console.log('Email column type fixed in exam_results table');
        }
      });
    } else {
      console.log('Email column already exists in exam_results table with correct type');
    }
  });
  
  // Check if user_id column exists in exam_results table and add it if it doesn't
  db.query(`
    SELECT COLUMN_NAME 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'exam_results' 
    AND COLUMN_NAME = 'user_id'
  `, (err, results) => {
    if (err) {
      console.error('Error checking for user_id column:', err);
      return;
    }
    
    if (results.length === 0) {
      // Column doesn't exist, add it
      db.query(`
        ALTER TABLE exam_results 
        ADD COLUMN user_id INT UNSIGNED NULL
      `, (alterErr) => {
        if (alterErr) {
          console.error('Error adding user_id column to exam_results:', alterErr);
        } else {
          console.log('user_id column added to exam_results table');
          
          // Add index for user_id
          db.query(`
            ALTER TABLE exam_results 
            ADD INDEX (user_id)
          `, (indexErr) => {
            if (indexErr) {
              console.error('Error adding user_id index to exam_results:', indexErr);
            } else {
              console.log('user_id index added to exam_results table');
            }
          });
        }
      });
    } else {
      console.log('user_id column already exists in exam_results table');
    }
  });
  
  // Check if indexes exist and add them if they don't
  db.query(`
    SELECT INDEX_NAME 
    FROM INFORMATION_SCHEMA.STATISTICS 
    WHERE TABLE_SCHEMA = DATABASE() 
    AND TABLE_NAME = 'exam_results' 
    AND INDEX_NAME = 'email'
  `, (err, results) => {
    if (err) {
      console.error('Error checking for email index:', err);
      return;
    }
    
    if (results.length === 0) {
      // Index doesn't exist, add it
      db.query(`
        ALTER TABLE exam_results 
        ADD INDEX (email)
      `, (alterErr) => {
        if (alterErr) {
          console.error('Error adding email index to exam_results:', alterErr);
        } else {
          console.log('Email index added to exam_results table');
        }
      });
    } else {
      console.log('Email index already exists in exam_results table');
    }
  });
  
  // Test route to verify the router is working
  router.get('/test', (req, res) => {
    res.json({ message: 'Exam papers router is working correctly' });
  });
  
  // Get all exam papers for a college (metadata only)
  router.get('/', (req, res) => {
    const { colg_id, user_id } = req.query;
    
    if (!colg_id) {
      return res.status(400).json({ error: 'College ID is required' });
    }
    
    let query = `
      SELECT ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.course_id, ep.subject, ep.specialization, ep.created_at, ep.updated_at 
      FROM exam_papers ep 
      WHERE ep.colg_id = ? 
      ORDER BY ep.created_at DESC
    `;
    
    let queryParams = [colg_id];
    
    // If user_id is provided, include exam taken status
    if (user_id) {
      query = `
        SELECT 
          ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.course_id, ep.subject, ep.specialization, ep.created_at, ep.updated_at,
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
      let title, description, colg_id, course_id, subject, specialization, fileBuffer, fileName, fileMime;
      
      // Check if we have files uploaded via FormData
      if (req.files && req.files.file) {
        const file = req.files.file;
        title = req.body.title;
        description = req.body.description;
        colg_id = req.body.colg_id;
        course_id = req.body.course_id;
        subject = req.body.subject;
        specialization = req.body.specialization;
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
        subject = req.body.subject;
        specialization = req.body.specialization;
        fileName = req.body.file_name;
        fileMime = req.body.file_mime;
        
        // Remove data URL prefix if present
        const base64Data = req.body.file_data.replace(/^data:.*?;base64,/, '');
        fileBuffer = Buffer.from(base64Data, 'base64');
      } 
      else {
        return res.status(400).json({ error: 'No file data provided' });
      }
      
      console.log("Received data:", { title, description, colg_id, course_id, subject, specialization, fileName });
      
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
        (colg_id, course_id, subject, specialization, title, description, file_name, file_data, file_mime, content_type, json_content)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      const values = [
        colg_id,
        course_id,
        subject || null,
        specialization || null,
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
    const { user_id } = req.query;
    
    let query = `
      SELECT id, title, description, file_name, content_type, course_id, subject, specialization, created_at 
      FROM exam_papers ep 
      WHERE colg_id = ? 
      ORDER BY created_at DESC
    `;
    
    let queryParams = [colgId];
    
    // If user_id is provided, include exam taken status
    if (user_id) {
      query = `
        SELECT 
          ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.course_id, ep.subject, ep.specialization, ep.created_at,
          EXISTS (
            SELECT 1 FROM exam_results 
            WHERE exam_id = ep.id AND user_id = ?
          ) as is_taken
        FROM exam_papers ep 
        WHERE ep.colg_id = ? 
        ORDER BY created_at DESC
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
  
  // Get exam papers by course ID (which is actually program ID)
  router.get('/course/:courseId', (req, res) => {
    const { courseId } = req.params;
    const { user_id } = req.query;
    
    let query = `
      SELECT ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.subject, ep.specialization, ep.created_at 
      FROM exam_papers ep 
      WHERE ep.course_id = ? 
      ORDER BY ep.created_at DESC
    `;
    
    let queryParams = [courseId];
    
    // If user_id is provided, include exam taken status
    if (user_id) {
      query = `
        SELECT 
          ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.subject, ep.specialization, ep.created_at,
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
  
  // Get all available subjects
  router.get('/subjects', (req, res) => {
    db.query(
      'SELECT DISTINCT subject FROM exam_papers WHERE subject IS NOT NULL',
      (err, results) => {
        if (err) {
          console.error('Error fetching subjects:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        const subjects = results.map(row => row.subject);
        console.log("Available subjects:", subjects);
        res.json(subjects);
      }
    );
  });
  
  // Get exam papers by subject
  router.get('/subject/:subject', (req, res) => {
    const { subject } = req.params;
    const { user_id } = req.query;
    
    console.log(`Searching for exams with subject: "${subject}"`);
    
    // First, let's check what subjects exist in the database
    db.query('SELECT DISTINCT subject FROM exam_papers WHERE subject IS NOT NULL', (err, subjects) => {
      if (err) {
        console.error('Error fetching subjects:', err);
      } else {
        console.log('Available subjects in database:', subjects.map(s => s.subject));
      }
      
      // Then proceed with the main query - include json_content and specialization
      let query = `
        SELECT ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.course_id, ep.subject, ep.specialization, ep.created_at, ep.json_content
        FROM exam_papers ep 
        WHERE ep.subject IS NOT NULL AND LOWER(ep.subject) = LOWER(?)
        ORDER BY ep.created_at DESC
      `;
      
      let queryParams = [subject];
      
      // If user_id is provided, include exam taken status
      if (user_id) {
        query = `
          SELECT 
            ep.id, ep.title, ep.description, ep.file_name, ep.content_type, ep.course_id, ep.subject, ep.specialization, ep.created_at, ep.json_content,
            EXISTS (
              SELECT 1 FROM exam_results 
              WHERE exam_id = ep.id AND user_id = ?
            ) as is_taken
          FROM exam_papers ep 
          WHERE ep.subject IS NOT NULL AND LOWER(ep.subject) = LOWER(?)
          ORDER BY ep.created_at DESC
        `;
        queryParams = [user_id, subject];
      }
      
      db.query(query, queryParams, (err, results) => {
        if (err) {
          console.error('Error fetching exam papers by subject:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        console.log(`Found ${results.length} exams for subject "${subject}"`);
        
        // Parse JSON content for each exam
        const parsedResults = results.map(exam => {
          if (exam.json_content && typeof exam.json_content === 'string') {
            try {
              exam.json_content = JSON.parse(exam.json_content);
            } catch (parseErr) {
              console.error('Error parsing JSON content for exam', exam.id, ':', parseErr);
              exam.json_content = null;
            }
          }
          return exam;
        });
        
        res.json(parsedResults);
      });
    });
  });
  
  // Start an exam - create an in-progress record
  router.post('/start-exam', verifyToken, (req, res) => {
    const { exam_id, user_id, course_id, email } = req.body;
    
    if (!exam_id || !user_id || !course_id || !email) {
      return res.status(400).json({ error: 'Exam ID, User ID, Course ID, and Email are required' });
    }
    
    // Check if user already has any record for this exam
    db.query(
      'SELECT id FROM exam_results WHERE exam_id = ? AND (user_id = ? OR email = ?)',
      [exam_id, user_id, email],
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
          'INSERT INTO exam_results (exam_id, user_id, course_id, email, status, started_at) VALUES (?, ?, ?, ?, ?, NOW())',
          [exam_id, user_id, course_id, email, 'in_progress'],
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
      'SELECT id FROM exam_results WHERE exam_id = ? AND (user_id = ? OR email = ?) AND status = "in_progress"',
      [exam_id, user_id, email],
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
              WHERE course_id = ? AND (student_id = ? OR email = ?)
            `;
            
            db.query(updateQuery, [course_id, user_id, email], (updateErr) => {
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
  
  // Check if user has already taken an exam
  router.get('/check-exam-status', (req, res) => {
    const { exam_id, user_id, email } = req.query;
    
    if (!exam_id || (!user_id && !email)) {
      return res.status(400).json({ error: 'Exam ID and either User ID or Email are required' });
    }
    
    let query, queryParams;
    
    if (user_id) {
      query = 'SELECT COUNT(*) as count FROM exam_results WHERE exam_id = ? AND user_id = ?';
      queryParams = [exam_id, user_id];
    } else {
      query = 'SELECT COUNT(*) as count FROM exam_results WHERE exam_id = ? AND email = ?';
      queryParams = [exam_id, email];
    }
    
    db.query(query, queryParams, (err, results) => {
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
  
  // GET /api/certifications?email=...
  router.get('/certifications', (req, res) => {
    const { email } = req.query;
    if (!email) return res.status(400).json({ msg: 'Email is required' });
    
    // Using only enroll table and joining with programs to get program name
    const query = `
      SELECT 
        e.*,
        p.name as program_name
      FROM enroll e
      LEFT JOIN programs p ON e.course_id = p.id
      WHERE e.email = ? AND e.course_completed = 1
    `;
    
    db.query(query, [email], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results);
    });
  });
  
  // Get exam results for a user by email, grouped by course
  router.get('/results', (req, res) => {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    // First, get all exam results for the user with course names from programs table
    const resultsQuery = `
      SELECT 
        er.id, er.exam_id, er.user_id, er.course_id, er.score, er.total_questions, 
        er.correct_answers, er.started_at, er.completed_at, er.status,
        ep.title as exam_title, ep.description as exam_description,
        p.course as course_name
      FROM exam_results er
      LEFT JOIN exam_papers ep ON er.exam_id = ep.id
      LEFT JOIN programs p ON er.course_id = p.id
      WHERE er.email = ?
      ORDER BY er.completed_at DESC
    `;
    
    db.query(resultsQuery, [email], (err, results) => {
      if (err) {
        console.error('Error fetching exam results:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      if (results.length === 0) {
        return res.json({ results: [] });
      }
      
      // Group results by course_id
      const groupedResults = {};
      
      results.forEach(result => {
        const courseId = result.course_id;
        
        if (!groupedResults[courseId]) {
          groupedResults[courseId] = {
            course_id: courseId,
            course_name: result.course_name || "Unknown Course",
            exams: []
          };
        }
        
        // Add exam details to the course group
        groupedResults[courseId].exams.push({
          id: result.id,
          exam_id: result.exam_id,
          title: result.exam_title,
          description: result.exam_description,
          score: result.score,
          total_questions: result.total_questions,
          correct_answers: result.correct_answers,
          status: result.status,
          started_at: result.started_at,
          completed_at: result.completed_at
        });
      });
      
      // Convert the grouped object to an array
      const responseArray = Object.values(groupedResults);
      
      res.json({ results: responseArray });
    });
  });
  
  // Download exam paper
  router.get('/download/:id', (req, res) => {
    const { id } = req.params;
    
    // Validate that id is a number
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid exam paper ID' });
    }
    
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
    
    // Validate that id is a number
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid exam paper ID' });
    }
    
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
  
  // Get exam paper details by ID - MOVED DOWN AFTER SPECIFIC ROUTES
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
        }
        
        res.json(paper);
      }
    );
  });

  router.get('/user', (req, res) => {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    // Query to get user details from the database
    db.query(
      'SELECT id, fname, lname, email FROM enroll WHERE email = ?',
      [email],
      (err, results) => {
        if (err) {
          console.error('Error fetching user details:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          return res.status(404).json({ error: 'User not found' });
        }
        
        res.json(results[0]);
      }
    );
  });
  
  // Get subjects for a course
  router.get('/subjects/:courseId', (req, res) => {
    const { courseId } = req.params;
    const { colg_id } = req.query;
    
    if (!courseId || !colg_id) {
      return res.status(400).json({ error: 'Course ID and College ID are required' });
    }
    
    db.query(
      'SELECT subjects FROM programs WHERE id = ? AND colg_id = ?',
      [courseId, colg_id],
      (err, results) => {
        if (err) {
          console.error('Error fetching subjects:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          return res.status(404).json({ error: 'Course not found' });
        }
        
        const subjectsData = results[0].subjects;
        
        // If subjectsData is null, return empty array
        if (!subjectsData) {
          return res.json([]);
        }
        
        // Parse JSON if it's a string, otherwise use as-is
        let subjectsArray;
        if (typeof subjectsData === 'string') {
          try {
            subjectsArray = JSON.parse(subjectsData);
          } catch (parseErr) {
            console.error('Error parsing subjects JSON:', parseErr);
            return res.status(500).json({ error: 'Error parsing subjects data' });
          }
        } else {
          subjectsArray = subjectsData;
        }
        
        // Ensure we return an array
        if (Array.isArray(subjectsArray)) {
          res.json(subjectsArray);
        } else if (typeof subjectsArray === 'object') {
          res.json(Object.values(subjectsArray));
        } else {
          console.error('Subjects data is not in expected format:', subjectsArray);
          res.json([]);
        }
      }
    );
  });

 // Get distinct courses for a college (similar to /programs endpoint)
router.get('/distinct-courses', (req, res) => {
  const { colg_id } = req.query;
  
  if (!colg_id) {
    return res.status(400).json({ error: 'College ID is required' });
  }
  
  console.log('Fetching distinct courses for college ID:', colg_id);
  
  // First, let's see what's in the programs table for this college
  db.query(
    'SELECT DISTINCT course, id FROM programs WHERE colg_id = ? AND course IS NOT NULL',
    [colg_id],
    (err, results) => {
      if (err) {
        console.error('Error fetching distinct courses:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      console.log('Raw distinct courses query result:', results);
      
      // Group by course name and get the first ID for each course
      const courseMap = new Map();
      results.forEach(program => {
        if (!courseMap.has(program.course)) {
          courseMap.set(program.course, program.id);
        }
      });
      
      // Convert to array format expected by frontend
      const coursesList = Array.from(courseMap.entries()).map(([courseName, id]) => ({
        id: id,
        course_name: courseName
      }));
      
      console.log('Processed distinct courses list:', coursesList);
      res.json(coursesList);
    }
  );
});

// Get all specializations for a specific course (course may have multiple entries)
router.get('/specializations-by-course', (req, res) => {
  const { course_name, colg_id } = req.query;
  
  if (!course_name || !colg_id) {
    return res.status(400).json({ error: 'Course name and College ID are required' });
  }
  
  console.log('Fetching specializations for course:', course_name, 'college ID:', colg_id);
  
  db.query(
    'SELECT DISTINCT specialization FROM programs WHERE course = ? AND colg_id = ? AND specialization IS NOT NULL',
    [course_name, colg_id],
    (err, results) => {
      if (err) {
        console.error('Error fetching specializations:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      console.log('Specializations query result:', results);
      
      // Extract all unique specializations
      const specializationsSet = new Set();
      
      results.forEach(row => {
        const specializationData = row.specialization;
        
        if (!specializationData) return;
        
        try {
          // Handle different data types
          if (typeof specializationData === 'string') {
            if (specializationData.trim().startsWith('[') || specializationData.trim().startsWith('{')) {
              const parsed = JSON.parse(specializationData);
              if (Array.isArray(parsed)) {
                parsed.forEach(spec => specializationsSet.add(spec));
              } else if (typeof parsed === 'object') {
                Object.values(parsed).forEach(spec => specializationsSet.add(spec));
              } else {
                specializationsSet.add(specializationData);
              }
            } else {
              specializationsSet.add(specializationData);
            }
          } else if (Buffer.isBuffer(specializationData)) {
            const bufferString = specializationData.toString('utf8');
            if (bufferString.trim().startsWith('[') || bufferString.trim().startsWith('{')) {
              const parsed = JSON.parse(bufferString);
              if (Array.isArray(parsed)) {
                parsed.forEach(spec => specializationsSet.add(spec));
              } else if (typeof parsed === 'object') {
                Object.values(parsed).forEach(spec => specializationsSet.add(spec));
              } else {
                specializationsSet.add(bufferString);
              }
            } else {
              specializationsSet.add(bufferString);
            }
          } else if (Array.isArray(specializationData)) {
            specializationData.forEach(spec => specializationsSet.add(spec));
          } else if (typeof specializationData === 'object' && specializationData !== null) {
            Object.values(specializationData).forEach(spec => specializationsSet.add(spec));
          } else {
            specializationsSet.add(String(specializationData));
          }
        } catch (parseErr) {
          console.error('Error parsing specialization data:', parseErr);
          specializationsSet.add(String(specializationData));
        }
      });
      
      const specializationsArray = Array.from(specializationsSet).filter(spec => spec && spec.trim() !== '');
      console.log('Processed specializations array:', specializationsArray);
      
      res.json(specializationsArray);
    }
  );
});

// Get subjects by course name and specialization
router.get('/subjects-by-course-specialization', (req, res) => {
  const { course_name, specialization, colg_id } = req.query;
  
  if (!course_name || !specialization || !colg_id) {
    return res.status(400).json({ error: 'Course name, specialization, and College ID are required' });
  }
  
  console.log('Fetching subjects for course:', course_name, 'specialization:', specialization, 'college ID:', colg_id);
  
  db.query(
    'SELECT subjects FROM programs WHERE course = ? AND specialization = ? AND colg_id = ?',
    [course_name, specialization, colg_id],
    (err, results) => {
      if (err) {
        console.error('Error fetching subjects:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      console.log('Subjects query result:', results);
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Course with specified specialization not found' });
      }
      
      const subjectsData = results[0].subjects;
      
      // If subjectsData is null, return empty array
      if (!subjectsData) {
        return res.json([]);
      }
      
      // Parse JSON if it's a string, otherwise use as-is
      let subjectsArray;
      if (typeof subjectsData === 'string') {
        try {
          subjectsArray = JSON.parse(subjectsData);
        } catch (parseErr) {
          console.error('Error parsing subjects JSON:', parseErr);
          return res.status(500).json({ error: 'Error parsing subjects data' });
        }
      } else {
        subjectsArray = subjectsData;
      }
      
      // Ensure we return an array
      if (Array.isArray(subjectsArray)) {
        console.log('Processed subjects array:', subjectsArray);
        res.json(subjectsArray);
      } else if (typeof subjectsArray === 'object') {
        const objValues = Object.values(subjectsArray);
        console.log('Converted subjects object to array:', objValues);
        res.json(objValues);
      } else {
        console.error('Subjects data is not in expected format:', subjectsArray);
        res.json([]);
      }
    }
  );
});
  
  return router;
};