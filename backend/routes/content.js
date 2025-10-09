const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const jwt = require('jsonwebtoken');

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

  // Add this endpoint after the verifyToken function
  router.get('/user/check-enrollments', verifyToken, (req, res) => {
    const userEmail = req.user.email;
    
    const query = `
      SELECT COUNT(*) as enrollmentCount
      FROM enroll
      WHERE email = ? AND paid_status = 'paid'
    `;
    
    db.query(query, [userEmail], (err, results) => {
      if (err) {
        console.error('Error checking enrollments:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      const hasPaidEnrollments = results[0].enrollmentCount > 0;
      res.json({ hasPaidEnrollments });
    });
  });
  
  // Get all courses that the user has paid for
// In your content.js file, update the /user/courses endpoint
// In routes/content.js, make sure you have this endpoint
router.get('/user/courses', verifyToken, (req, res) => {
  const userEmail = req.user.email;

  const query = `
    SELECT e.id, e.course_id, p.course as degree_courses, p.duration_value, p.duration_unit, 
           p.specialization, e.status, p.colg_id, p.university_name, e.course_completed,
           e.fname, e.mname, e.lname, e.email, e.mobile_number, e.phone, e.address
    FROM enroll e
    JOIN programs p ON e.course_id = p.id
    WHERE e.email = ? AND e.paid_status = 'paid'
  `;

  db.query(query, [userEmail], (err, results) => {
    if (err) {
      console.error('Error fetching paid courses:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    console.log('User courses results:', results);
    res.json(results);
  });
});
  router.get('/user/courses/:courseId/content', verifyToken, (req, res) => {
  const userEmail = req.user.email;
  const courseId = req.params.courseId;

  // Verify the user has paid for this course
  const verifyQuery = `
    SELECT e.colg_id, p.course, p.specialization, e.course_completed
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

    const { colg_id, course, specialization, course_completed } = results[0];

    // Get all content grouped by semester with completion status
    const contentQuery = `
      SELECT 'video' as type, v.id, v.title, v.url, v.description, v.semester, 
             NULL as file_name, NULL as file_path, NULL as file_size,
             (SELECT completed FROM video_completions vc WHERE vc.video_id = v.id AND vc.user_email = ? AND vc.course_id = ?) as is_completed
      FROM videos v
      WHERE v.college_id = ? AND v.course = ? AND v.specialization = ?
      UNION ALL
      SELECT 'document' as type, id, title, description as url, description, semester, file_name, file_path, file_size, FALSE as is_completed
      FROM documents 
      WHERE college_id = ? AND course = ? AND specialization = ?
      UNION ALL
      SELECT 'material' as type, id, title, description as url, description, semester, file_name, file_path, file_size, FALSE as is_completed
      FROM materials 
      WHERE college_id = ? AND course = ? AND specialization = ?
      ORDER BY semester, type, title
    `;

    db.query(contentQuery, [userEmail, courseId, colg_id, course, specialization, colg_id, course, specialization, colg_id, course, specialization], (err, contentResults) => {
      if (err) {
        console.error('Error fetching course content:', err);
        return res.status(500).json({ msg: 'Server error' });
      }

      // Group content by semester and calculate course-wide video stats
      const contentBySemester = {};
      let totalVideos = 0;
      let completedVideos = 0;
      const completedVideosBySemester = {};

      contentResults.forEach(item => {
        const semester = item.semester || 'Semester 1';
        if (!contentBySemester[semester]) {
          contentBySemester[semester] = {
            videos: [],
            documents: [],
            materials: []
          };
          completedVideosBySemester[semester] = { total: 0, completed: 0 };
        }

        if (item.type === 'video') {
          contentBySemester[semester].videos.push({
            id: item.id,
            title: item.title,
            url: item.url,
            description: item.description,
            is_completed: item.is_completed === 1
          });
          completedVideosBySemester[semester].total += 1;
          totalVideos += 1;
          if (item.is_completed === 1) {
            completedVideosBySemester[semester].completed += 1;
            completedVideos += 1;
          }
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

      // Determine which semesters are unlocked
      const semesters = Object.keys(contentBySemester).sort((a, b) => {
        const numA = parseInt(a.match(/\d+/)?.[0] || 0);
        const numB = parseInt(b.match(/\d+/)?.[0] || 0);
        return numA - numB;
      });
      const unlockedSemesters = [semesters[0]];
      for (let i = 0; i < semesters.length - 1; i++) {
        const currentSemester = semesters[i];
        if (completedVideosBySemester[currentSemester].total > 0 &&
            completedVideosBySemester[currentSemester].total === completedVideosBySemester[currentSemester].completed) {
          unlockedSemesters.push(semesters[i + 1]);
        }
      }

      res.json({
        course_id: courseId,
        course,
        specialization,
        content: contentBySemester,
        unlockedSemesters,
        courseVideoStats: { totalVideos, completedVideos },
        course_completed
      });
    });
  });
});
  // Get course content by course name
  router.get('/user/courses/byname/:courseName/content', verifyToken, (req, res) => {
    const userEmail = req.user.email;
    const courseName = req.params.courseName;
    
    // Verify the user has paid for this course
    const verifyQuery = `
      SELECT e.colg_id, p.id as course_id, p.course, p.specialization
      FROM enroll e
      JOIN programs p ON e.course_id = p.id
      WHERE e.email = ? AND p.course = ? AND e.paid_status = 'paid'
    `;
    
    db.query(verifyQuery, [userEmail, courseName], (err, results) => {
      if (err) {
        console.error('Error verifying course enrollment:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      if (results.length === 0) {
        return res.status(403).json({ msg: 'Not enrolled in this course or payment not completed' });
      }
      
      const { colg_id, course_id, course, specialization } = results[0];
      
      // Get all content grouped by semester with completion status
      const contentQuery = `
        SELECT 'video' as type, v.id, v.title, v.url, v.description, v.semester, 
               NULL as file_name, NULL as file_path, NULL as file_size,
               (SELECT completed FROM video_completions vc WHERE vc.video_id = v.id AND vc.user_email = ? AND vc.course_id = ?) as is_completed
        FROM videos v
        WHERE v.college_id = ? AND v.course = ? AND v.specialization = ?
        UNION ALL
        SELECT 'document' as type, id, title, description as url, description, semester, file_name, file_path, file_size, FALSE as is_completed
        FROM documents 
        WHERE college_id = ? AND course = ? AND specialization = ?
        UNION ALL
        SELECT 'material' as type, id, title, description as url, description, semester, file_name, file_path, file_size, FALSE as is_completed
        FROM materials 
        WHERE college_id = ? AND course = ? AND specialization = ?
        ORDER BY semester, type, title
      `;
      
      db.query(contentQuery, [userEmail, course_id, colg_id, course, specialization, colg_id, course, specialization, colg_id, course, specialization], (err, contentResults) => {
        if (err) {
          console.error('Error fetching course content:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        // Group content by semester and determine unlocked semesters
        const contentBySemester = {};
        const completedVideosBySemester = {};
        contentResults.forEach(item => {
          const semester = item.semester || 'Semester 1';
          if (!contentBySemester[semester]) {
            contentBySemester[semester] = {
              videos: [],
              documents: [],
              materials: []
            };
            completedVideosBySemester[semester] = { total: 0, completed: 0 };
          }
          
          if (item.type === 'video') {
            contentBySemester[semester].videos.push({
              id: item.id,
              title: item.title,
              url: item.url,
              description: item.description,
              is_completed: item.is_completed === 1
            });
            completedVideosBySemester[semester].total += 1;
            if (item.is_completed === 1) {
              completedVideosBySemester[semester].completed += 1;
            }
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
        
        // Determine which semesters are unlocked
        const semesters = Object.keys(contentBySemester).sort((a, b) => {
          const numA = parseInt(a.match(/\d+/)?.[0] || 0);
          const numB = parseInt(b.match(/\d+/)?.[0] || 0);
          return numA - numB;
        });
        const unlockedSemesters = [semesters[0]];
        for (let i = 0; i < semesters.length - 1; i++) {
          const currentSemester = semesters[i];
          if (completedVideosBySemester[currentSemester].total > 0 && 
              completedVideosBySemester[currentSemester].total === completedVideosBySemester[currentSemester].completed) {
            unlockedSemesters.push(semesters[i + 1]);
          }
        }
        
        res.json({
          course_id,
          course,
          specialization,
          content: contentBySemester,
          unlockedSemesters
        });
      });
    });
  });
// Mark a video as completed
router.post('/user/videos/:videoId/complete', verifyToken, (req, res) => {
  console.log('Received POST request to /user/videos/:videoId/complete', req.params, req.body); // Debug log
  const userEmail = req.user.email;
  const videoId = req.params.videoId;
  const { courseId, semester } = req.body;

  if (!courseId || !semester) {
    return res.status(400).json({ msg: 'Course ID and semester are required' });
  }

  const query = `
    INSERT INTO video_completions (user_email, video_id, course_id, semester, completed, completed_at)
    VALUES (?, ?, ?, ?, TRUE, NOW())
    ON DUPLICATE KEY UPDATE completed = TRUE, completed_at = NOW()
  `;

  db.query(query, [userEmail, videoId, courseId, semester], (err, result) => {
    if (err) {
      console.error('Error marking video as completed:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    console.log('Insert/Update result:', result); // Debug log

    // Check if the course is now fully completed
    const getCourseDetailsQuery = `
      SELECT p.course, p.specialization, e.colg_id
      FROM enroll e
      JOIN programs p ON e.course_id = p.id
      WHERE e.email = ? AND e.course_id = ?
    `;

    db.query(getCourseDetailsQuery, [userEmail, courseId], (detailsErr, detailsResults) => {
      if (detailsErr || detailsResults.length === 0) {
        console.error('Error getting course details:', detailsErr);
        return res.status(201).json({ msg: 'Video marked as completed' });
      }

      const { course, specialization, colg_id } = detailsResults[0];

      // Get total number of videos for the course
      const totalVideosQuery = `
        SELECT COUNT(*) as total
        FROM videos
        WHERE college_id = ? AND course = ? AND specialization = ?
      `;

      db.query(totalVideosQuery, [colg_id, course, specialization], (totalErr, totalResults) => {
        if (totalErr) {
          console.error('Error getting total videos:', totalErr);
          return res.status(201).json({ msg: 'Video marked as completed' });
        }

        const totalVideos = totalResults[0].total;

        // If no videos, optionally mark course as completed (adjust logic if needed)
        if (totalVideos === 0) {
          const updateEnrollQuery = `UPDATE enroll SET course_completed = 1 WHERE email = ? AND course_id = ?`;
          db.query(updateEnrollQuery, [userEmail, courseId], (updateErr) => {
            if (updateErr) console.error('Error updating enroll (no videos):', updateErr);
          });
          return res.status(201).json({ msg: 'Video marked as completed' });
        }

        // Get number of completed videos
        const completedVideosQuery = `
          SELECT COUNT(DISTINCT video_id) as completed
          FROM video_completions
          WHERE user_email = ? AND course_id = ? AND completed = 1
        `;

        db.query(completedVideosQuery, [userEmail, courseId], (compErr, compResults) => {
          if (compErr) {
            console.error('Error getting completed videos count:', compErr);
            return res.status(201).json({ msg: 'Video marked as completed' });
          }

          const completedVideos = compResults[0].completed;

          // If all videos are completed, update enroll.course_completed to 1
          if (completedVideos >= totalVideos) {
            const updateEnrollQuery = `
              UPDATE enroll 
              SET course_completed = 1 
              WHERE email = ? AND course_id = ?
            `;
            db.query(updateEnrollQuery, [userEmail, courseId], (updateErr, updateResult) => {
              if (updateErr) {
                console.error('Error updating enroll:', updateErr);
              }
              return res.status(201).json({ msg: 'Video marked as completed' });
            });
          } else {
            return res.status(201).json({ msg: 'Video marked as completed' });
          }
        });
      });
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

  const insertVideoQuery = `
    INSERT INTO videos (title, url, description, college_id, course, specialization, semester, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  const values = [title, url, description, college_id, course, specialization, semester];
  console.log('Query values:', values);

  db.query(insertVideoQuery, values, (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ msg: 'Server error' });
    }

    console.log('Insert result:', result);

    // Reset course_completed flag for all users enrolled in this course
    const resetCourseCompletedQuery = `
      UPDATE enroll
      SET course_completed = 0
      WHERE course_id = (
        SELECT id FROM programs WHERE course = ? AND specialization = ? AND colg_id = ?
      ) AND paid_status = 'paid'
    `;

    db.query(resetCourseCompletedQuery, [course, specialization, college_id], (resetErr, resetResult) => {
      if (resetErr) {
        console.error('Error resetting course_completed:', resetErr);
        // Continue with response even if reset fails to avoid blocking video creation
      }
      console.log('Reset course_completed result:', resetResult);

      res.status(201).json({ id: result.insertId, ...req.body });
    });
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
  
  // Document upload with error handling
  router.post('/documents', (req, res) => {
  console.log('POST /documents endpoint called');
  console.log('Request body:', req.body);
  console.log('Request files:', req.files);
  
  if (!req.files || !req.files.file) {
    return res.status(400).json({ msg: 'No file uploaded' });
  }
  
  const { title, description, college_id, course, specialization, semester } = req.body;
  const file = req.files.file;
  
  if (!title || !college_id || !course || !specialization || !semester) {
    console.log('Missing required fields');
    return res.status(400).json({ msg: 'All required fields must be filled' });
  }
  
  const uploadPath = path.join(__dirname, '../uploads/');
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }
  
  const fileName = `${Date.now()}-${file.name}`;
  const filePath = path.join(uploadPath, fileName);
  
  file.mv(filePath, (err) => {
    if (err) {
      console.error('Error saving file:', err);
      return res.status(500).json({ msg: 'Error saving file' });
    }
    
    // Store relative path instead of absolute path
    const relativePath = `uploads/${fileName}`;
    
    const query = `
      INSERT INTO documents (title, description, file_name, file_path, file_size, college_id, course, specialization, semester, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    
    const documentData = [
      title,
      description,
      file.name,
      relativePath, // Store relative path
      `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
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
      res.status(201).json({ id: result.insertId, ...req.body, file: { name: file.name, path: relativePath } });
    });
  });
});
  
  router.put('/documents/:id', (req, res) => {
    console.log('PUT /documents endpoint called');
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    
    const { id } = req.params;
    const { title, description, semester } = req.body;
    
    // If a new file is uploaded, update file info as well
    if (req.files && req.files.file) {
      const file = req.files.file;
      
      const uploadPath = path.join(__dirname, '../uploads/');
      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }
      
      const fileName = `${Date.now()}-${file.name}`;
      const filePath = path.join(uploadPath, fileName);
      
      file.mv(filePath, (err) => {
        if (err) {
          console.error('Error saving file:', err);
          return res.status(500).json({ msg: 'Error saving file' });
        }
        
        const query = `
          UPDATE documents 
          SET title = ?, description = ?, file_name = ?, file_path = ?, file_size = ?, semester = ?, updated_at = NOW()
          WHERE id = ?
        `;
        
        const documentData = [
          title,
          description,
          file.name,
          filePath,
          `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          semester,
          id
        ];
        
        db.query(query, documentData, (err, result) => {
          if (err) return res.status(500).json({ msg: 'Server error' });
          if (result.affectedRows === 0) return res.status(404).json({ msg: 'Document not found' });
          res.json({ msg: 'Document updated successfully' });
        });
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
  
  // Material upload with error handling
  router.post('/materials', (req, res) => {
    console.log('POST /materials endpoint called');
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    
    if (!req.files || !req.files.file) {
      return res.status(400).json({ msg: 'No file uploaded' });
    }
    
    const { title, description, college_id, course, specialization, semester } = req.body;
    const file = req.files.file;
    
    if (!title || !college_id || !course || !specialization || !semester) {
      console.log('Missing required fields');
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }
    
    const uploadPath = path.join(__dirname, '../uploads/');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    const fileName = `${Date.now()}-${file.name}`;
    const filePath = path.join(uploadPath, fileName);
    
    file.mv(filePath, (err) => {
      if (err) {
        console.error('Error saving file:', err);
        return res.status(500).json({ msg: 'Error saving file' });
      }
      
      const query = `
        INSERT INTO materials (title, description, file_name, file_path, file_size, college_id, course, specialization, semester, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `;
      
      const materialData = [
        title,
        description,
        file.name,
        filePath,
        `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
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
        res.status(201).json({ id: result.insertId, ...req.body, file: { name: file.name, path: filePath } });
      });
    });
  });
  
  router.put('/materials/:id', (req, res) => {
    console.log('PUT /materials endpoint called');
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);
    
    const { id } = req.params;
    const { title, description, semester } = req.body;
    
    // If a new file is uploaded, update file info as well
    if (req.files && req.files.file) {
      const file = req.files.file;
      
      const uploadPath = path.join(__dirname, '../uploads/');
      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }
      
      const fileName = `${Date.now()}-${file.name}`;
      const filePath = path.join(uploadPath, fileName);
      
      file.mv(filePath, (err) => {
        if (err) {
          console.error('Error saving file:', err);
          return res.status(500).json({ msg: 'Error saving file' });
        }
        
        const query = `
          UPDATE materials 
          SET title = ?, description = ?, file_name = ?, file_path = ?, file_size = ?, semester = ?, updated_at = NOW()
          WHERE id = ?
        `;
        
        const materialData = [
          title,
          description,
          file.name,
          filePath,
          `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          semester,
          id
        ];
        
        db.query(query, materialData, (err, result) => {
          if (err) return res.status(500).json({ msg: 'Server error' });
          if (result.affectedRows === 0) return res.status(404).json({ msg: 'Material not found' });
          res.json({ msg: 'Material updated successfully' });
        });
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

  // Add file pr// Fix document preview endpoint
router.get('/documents/:id/preview', (req, res) => {
  const { id } = req.params;
  
  const query = 'SELECT file_path, file_name FROM documents WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Error fetching document:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ msg: 'Document not found' });
    }
    
    const document = results[0];
    let filePath = document.file_path;
    
    // If it's a relative path, make it absolute
    if (!path.isAbsolute(filePath)) {
      filePath = path.join(__dirname, '..', filePath);
    }
    
    console.log('Looking for file at:', filePath); // Debug log
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.error('File not found at path:', filePath);
      return res.status(404).json({ msg: 'File not found at specified path' });
    }
    
    // Determine content type based on file extension
    const ext = path.extname(document.file_name).toLowerCase();
    let contentType = 'application/octet-stream';
    
    if (ext === '.pdf') contentType = 'application/pdf';
    else if (ext === '.doc') contentType = 'application/msword';
    else if (ext === '.docx') contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    else if (ext === '.txt') contentType = 'text/plain';
    else if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';
    else if (ext === '.png') contentType = 'image/png';
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${document.file_name}"`);
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.on('error', (error) => {
      console.error('Error streaming file:', error);
      res.status(500).json({ msg: 'Error streaming file' });
    });
    fileStream.pipe(res);
  });
});

// Fix material preview endpoint (similar fix)
router.get('/materials/:id/preview', (req, res) => {
  const { id } = req.params;
  
  const query = 'SELECT file_path, file_name FROM materials WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Error fetching material:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ msg: 'Material not found' });
    }
    
    const material = results[0];
    let filePath = material.file_path;
    
    // If it's a relative path, make it absolute
    if (!path.isAbsolute(filePath)) {
      filePath = path.join(__dirname, '..', filePath);
    }
    
    console.log('Looking for material file at:', filePath); // Debug log
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.error('Material file not found at path:', filePath);
      return res.status(404).json({ msg: 'File not found' });
    }
    
    // Determine content type based on file extension
    const ext = path.extname(material.file_name).toLowerCase();
    let contentType = 'application/octet-stream';
    
    if (ext === '.pdf') contentType = 'application/pdf';
    else if (ext === '.doc') contentType = 'application/msword';
    else if (ext === '.docx') contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    else if (ext === '.ppt') contentType = 'application/vnd.ms-powerpoint';
    else if (ext === '.pptx') contentType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
    else if (ext === '.zip') contentType = 'application/zip';
    else if (ext === '.txt') contentType = 'text/plain';
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${material.file_name}"`);
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.on('error', (error) => {
      console.error('Error streaming material file:', error);
      res.status(500).json({ msg: 'Error streaming file' });
    });
    fileStream.pipe(res);
  });
});

  router.get('/user/courses-certificate', verifyToken, (req, res) => {
  const userEmail = req.user.email;
  
  const query = `
    SELECT e.id, e.course_id, p.course as degree_courses, p.duration_value, p.duration_unit, 
           p.specialization, e.status, p.colg_id, p.university_name, e.course_completed,
           e.fname, e.mname, e.lname, e.email, e.mobile_number, e.phone, e.address
    FROM enroll e
    JOIN programs p ON e.course_id = p.id
    WHERE e.email = ? AND e.paid_status = 'paid' AND e.course_completed = 1
  `;
  
  db.query(query, [userEmail], (err, results) => {
    if (err) {
      console.error('Error fetching paid courses:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    res.json(results);
  });
});
  
  return router;
};