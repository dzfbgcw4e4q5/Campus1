const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');

// Middleware to verify JWT and get user info
const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ msg: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ msg: 'No token provided' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret', (err, decoded) => {
      if (err) {
        console.error('JWT verification error:', err);
        return res.status(401).json({ msg: 'Failed to authenticate token' });
      }
      req.userEmail = decoded.email;
      next();
    });
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(500).json({ msg: 'Server error during authentication' });
  }
};

module.exports = (db) => {
  // Get user summary data for a specific college
  router.get('/users-summary', (req, res) => {
    console.log("Users summary endpoint called");
    
    // Get college ID from query parameters
    const colg_id = req.query.colg_id;
    if (!colg_id) {
      return res.status(400).json({ msg: 'College ID is required' });
    }
    
    try {
      // Get total users count for this college
      db.query('SELECT COUNT(*) as total FROM enroll WHERE colg_id = ?', [colg_id], (err, totalResult) => {
        if (err) {
          console.error('Error fetching total users:', err);
          return res.status(500).json({ msg: 'Error fetching total users' });
        }
        
        // Get active users count for this college
        db.query('SELECT COUNT(*) as active FROM enroll WHERE status = "Active" AND colg_id = ?', [colg_id], (err, activeResult) => {
          if (err) {
            console.error('Error fetching active users:', err);
            return res.status(500).json({ msg: 'Error fetching active users' });
          }
          
          // Get admins count for this college
          db.query('SELECT COUNT(*) as admins FROM admin WHERE colg_id = ?', [colg_id], (err, adminResult) => {
            if (err) {
              console.error('Error fetching admins:', err);
              return res.status(500).json({ msg: 'Error fetching admins' });
            }
          
              
              // Get students count for this college
              db.query('SELECT COUNT(*) as students FROM enroll WHERE (degree_courses LIKE "%bachelor%" OR degree_courses LIKE "%master%" OR degree_courses LIKE "%diploma%" OR degree_courses LIKE "%certificate%") AND colg_id = ?', [colg_id], (err, studentResult) => {
                if (err) {
                  console.error('Error fetching students:', err);
                  studentResult = [{ students: 0 }];
                }
                
                // Combine results
                const summary = [
                  { label: "Total Users", value: totalResult[0].total },
                  { label: "Active Users", value: activeResult[0].active },
                  { label: "Admins", value: adminResult[0].admins },
                  { label: "Students", value: studentResult[0].students },
                ];
                
                res.json(summary);
              });
          });
        });
      });
    } catch (error) {
      console.error('Unexpected error in users-summary:', error);
      res.status(500).json({ msg: 'Unexpected error' });
    }
  });
  
// In your backend dashboard routes file (e.g., dashboard.js)

router.get('/programs-summary', (req, res) => {
  console.log("Programs summary endpoint called");
  
  // Get college ID from query parameters
  const colg_id = req.query.colg_id;
  if (!colg_id) {
    return res.status(400).json({ msg: 'College ID is required' });
  }
  
  try {
    // Get total programs count for this college where course_name is not null/empty
    db.query(
      'SELECT COUNT(*) as total FROM programs WHERE status = "Active" AND colg_id = ? AND (course_name IS NOT NULL AND course_name != "")', 
      [colg_id], 
      (err, totalResult) => {
        if (err) {
          console.error('Error fetching total programs:', err);
          return res.status(500).json({ msg: 'Error fetching total programs' });
        }
        
        // Get undergraduate programs count for this college where course_name is not null/empty
        db.query(
          'SELECT COUNT(*) as undergraduate FROM programs WHERE education_level = "Undergraduate" AND status = "Active" AND colg_id = ? AND (course_name IS NOT NULL AND course_name != "")', 
          [colg_id], 
          (err, undergradResult) => {
            if (err) {
              console.error('Error fetching undergraduate programs:', err);
              return res.status(500).json({ msg: 'Error fetching undergraduate programs' });
            }
            
            // Get postgraduate programs count for this college where course_name is not null/empty
            db.query(
              'SELECT COUNT(*) as postgraduate FROM programs WHERE education_level = "Postgraduate" AND status = "Active" AND colg_id = ? AND (course_name IS NOT NULL AND course_name != "")', 
              [colg_id], 
              (err, postgradResult) => {
                if (err) {
                  console.error('Error fetching postgraduate programs:', err);
                  return res.status(500).json({ msg: 'Error fetching postgraduate programs' });
                }
                
                // Get diploma programs count for this college where course_name is not null/empty
                db.query(
                  'SELECT COUNT(*) as diploma FROM programs WHERE education_level = "Diploma" AND status = "Active" AND colg_id = ? AND (course_name IS NOT NULL AND course_name != "")', 
                  [colg_id], 
                  (err, diplomaResult) => {
                    if (err) {
                      console.error('Error fetching diploma programs:', err);
                      return res.status(500).json({ msg: 'Error fetching diploma programs' });
                    }
                    
                    // Combine results
                    const summary = [
                      { label: "Total Programs", value: totalResult[0].total },
                      { label: "UG", value: undergradResult[0].undergraduate },
                      { label: "PG", value: postgradResult[0].postgraduate },
                      { label: "Diploma", value: diplomaResult[0].diploma },
                    ];
                    
                    res.json(summary);
                  }
                );
              }
            );
          }
        );
      }
    );
  } catch (error) {
    console.error('Unexpected error in programs-summary:', error);
    res.status(500).json({ msg: 'Unexpected error' });
  }
});

  // Get notifications (static for now)
  router.get('/notifications', (req, res) => {
    console.log("Notifications endpoint called");
    
    const notifications = [
      { title: "Welcome to Campus1!", date: "Jan 1, 2025" },
      { title: "New Program: BSc Data Science", date: "Feb 15, 2025" },
      { title: "Profile Update Available", date: "Mar 10, 2025" },
    ];
    
    res.json(notifications);
  });

  // Get college name by college ID
  router.get('/college-name/:colg_id', (req, res) => {
    const { colg_id } = req.params;
    
    db.query('SELECT university_name FROM programs WHERE colg_id = ? LIMIT 1', [colg_id], (err, results) => {
      if (err) {
        console.error('Error fetching college name:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      if (results.length === 0) {
        return res.json({ collegeName: colg_id });
      }
      
      const collegeName = results[0].university_name || colg_id;
      res.json({ collegeName });
    });
  });
  
  // Upload profile picture as BLOB
  router.post('/upload-profile-picture', verifyToken, (req, res) => {
    try {
      console.log('Upload request received');
      console.log('req.files:', req.files);

      // Check if files were uploaded
      if (!req.files || Object.keys(req.files).length === 0) {
        console.log('No files uploaded');
        return res.status(400).json({ msg: 'No files were uploaded.' });
      }

      // Get the uploaded file
      const photo = req.files.photo;
      console.log('Photo object:', photo);
      
      if (!photo) {
        console.log('No photo in request');
        return res.status(400).json({ msg: 'No photo uploaded.' });
      }

      // Check file type
      if (!photo.mimetype.startsWith('image/')) {
        console.log('Invalid file type:', photo.mimetype);
        return res.status(400).json({ msg: 'Only image files are allowed!' });
      }

      // Check file size (5MB)
      if (photo.size > 5 * 1024 * 1024) {
        console.log('File too large:', photo.size);
        return res.status(400).json({ msg: 'File size too large. Maximum size is 5MB.' });
      }

      // Get image data as buffer
      const imageData = photo.data;
      
      // Update database with image BLOB
      db.query('UPDATE students SET photo = ? WHERE email = ?', [imageData, req.userEmail], (updateErr) => {
        if (updateErr) {
          console.error('Error updating profile picture:', updateErr);
          return res.status(500).json({ msg: 'Error updating profile picture' });
        }

        console.log('Database updated successfully');
        res.json({ 
          msg: 'Profile picture uploaded successfully'
        });
      });
    } catch (err) {
      console.error('Error in upload:', err);
      res.status(500).json({ msg: 'Server error during upload' });
    }
  });

  // Get student profile info with BLOB as base64
  router.get('/student/profile', verifyToken, (req, res) => {
    db.query('SELECT photo FROM students WHERE email = ?', [req.userEmail], (err, results) => {
      if (err) {
        console.error('Error fetching student profile:', err);
        return res.status(500).json({ msg: 'Error fetching student profile' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ msg: 'Student not found' });
      }
      
      // Convert BLOB to base64 if it exists
      let photoBase64 = null;
      if (results[0].photo) {
        // If photo is a Buffer, convert to base64
        if (Buffer.isBuffer(results[0].photo)) {
          photoBase64 = `data:image/jpeg;base64,${results[0].photo.toString('base64')}`;
        }
      }
      
      res.json({ photo: photoBase64 });
    });
  });

  // Delete profile picture (set BLOB to NULL)
  router.delete('/delete-profile-picture', verifyToken, (req, res) => {
    // Update database to remove photo
    db.query('UPDATE students SET photo = NULL WHERE email = ?', [req.userEmail], (updateErr) => {
      if (updateErr) {
        console.error('Error updating student photo:', updateErr);
        return res.status(500).json({ msg: 'Error updating student photo' });
      }

      res.json({ msg: 'Profile picture deleted successfully' });
    });
  });

  return router;
};