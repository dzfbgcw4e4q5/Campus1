const express = require('express');
const router = express.Router();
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
            
            // Get faculty count for this college
            db.query('SELECT COUNT(*) as faculty FROM enroll WHERE (degree_courses LIKE "%faculty%" OR degree_courses LIKE "%teacher%" OR degree_courses LIKE "%professor%") AND colg_id = ?', [colg_id], (err, facultyResult) => {
              if (err) {
                console.error('Error fetching faculty:', err);
                facultyResult = [{ faculty: 0 }];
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
                  { label: "Faculty", value: facultyResult[0].faculty },
                  { label: "Students", value: studentResult[0].students },
                ];
                
                res.json(summary);
              });
            });
          });
        });
      });
    } catch (error) {
      console.error('Unexpected error in users-summary:', error);
      res.status(500).json({ msg: 'Unexpected error' });
    }
  });
  
  // Get programs summary data for a specific college
  router.get('/programs-summary', (req, res) => {
    console.log("Programs summary endpoint called");
    
    // Get college ID from query parameters
    const colg_id = req.query.colg_id;
    if (!colg_id) {
      return res.status(400).json({ msg: 'College ID is required' });
    }
    
    try {
      // Get total programs count for this college
      db.query('SELECT COUNT(*) as total FROM programs WHERE status = "Active" AND colg_id = ?', [colg_id], (err, totalResult) => {
        if (err) {
          console.error('Error fetching total programs:', err);
          return res.status(500).json({ msg: 'Error fetching total programs' });
        }
        
        // Get undergraduate programs count for this college
        db.query('SELECT COUNT(*) as undergraduate FROM programs WHERE course = "Undergraduate" AND status = "Active" AND colg_id = ?', [colg_id], (err, undergradResult) => {
          if (err) {
            console.error('Error fetching undergraduate programs:', err);
            return res.status(500).json({ msg: 'Error fetching undergraduate programs' });
          }
          
          // Get postgraduate programs count for this college
          db.query('SELECT COUNT(*) as postgraduate FROM programs WHERE course = "Postgraduate" AND status = "Active" AND colg_id = ?', [colg_id], (err, postgradResult) => {
            if (err) {
              console.error('Error fetching postgraduate programs:', err);
              return res.status(500).json({ msg: 'Error fetching postgraduate programs' });
            }
            
            // Get diploma programs count for this college
            db.query('SELECT COUNT(*) as diploma FROM programs WHERE course = "Diploma" AND status = "Active" AND colg_id = ?', [colg_id], (err, diplomaResult) => {
              if (err) {
                console.error('Error fetching diploma programs:', err);
                return res.status(500).json({ msg: 'Error fetching diploma programs' });
              }
              
              // Combine results
              const summary = [
                { label: "Total Programs", value: totalResult[0].total },
                { label: "Undergraduate", value: undergradResult[0].undergraduate },
                { label: "Postgraduate", value: postgradResult[0].postgraduate },
                { label: "Diploma", value: diplomaResult[0].diploma },
              ];
              
              res.json(summary);
            });
          });
        });
      });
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
  
  return router;
};