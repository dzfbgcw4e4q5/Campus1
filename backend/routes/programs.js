// ------------ backend/routes/programs.js -----------------------------------------------
const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Helper function to get college IDs for a referral_id
  const getCollegeIdsForReferral = (referral_id, callback) => {
    db.query(
      'SELECT college_commissions FROM partners WHERE referral_id = ? AND status = "Active"',
      [referral_id],
      (err, partnerResults) => {
        if (err) {
          return callback(err, []);
        }
        let collegeIds = [];
        if (partnerResults.length > 0) {
          try {
            const rawCommissions = partnerResults[0].college_commissions;
            // Handle different possible formats of college_commissions
            if (rawCommissions) {
              // If it's a string, try to parse as JSON
              if (typeof rawCommissions === 'string') {
                try {
                  const commissions = JSON.parse(rawCommissions);
                  if (Array.isArray(commissions)) {
                    // If array elements are objects, extract colg_id
                    if (commissions.length > 0 && typeof commissions[0] === 'object') {
                      collegeIds = commissions
                        .map(item => item.colg_id || item.collegeId || item.id)
                        .filter(id => id && id.toString().trim() !== '');
                    } else {
                      // If array elements are strings
                      collegeIds = commissions
                        .filter(id => id && id.toString().trim() !== '');
                    }
                  } else if (commissions) {
                    // Single value
                    collegeIds = [commissions.toString()].filter(id => id && id.trim() !== '');
                  }
                } catch (e) {
                  // If JSON parsing fails, try comma-separated string
                  collegeIds = rawCommissions.split(',')
                    .map(id => id.trim())
                    .filter(id => id);
                }
              } else if (Array.isArray(rawCommissions)) {
                // Already an array
                if (rawCommissions.length > 0 && typeof rawCommissions[0] === 'object') {
                  collegeIds = rawCommissions
                    .map(item => item.colg_id || item.collegeId || item.id)
                    .filter(id => id && id.toString().trim() !== '');
                } else {
                  collegeIds = rawCommissions
                    .filter(id => id && id.toString().trim() !== '');
                }
              } else if (rawCommissions) {
                // Single value
                collegeIds = [rawCommissions.toString()].filter(id => id && id.trim() !== '');
              }
            }
          } catch (e) {
            console.error('Error processing college_commissions:', e);
          }
        }
        callback(null, collegeIds);
      }
    );
  };

  // Add college endpoint
  router.post('/colleges', (req, res) => {
    try {
      const { 
        university_name, 
        colg_id, 
        contact_no, 
        whatsapp_no, 
        email, 
        status = 'Active'
      } = req.body;
      
      const university_logo = req.files ? req.files.university_logo : null;
      
      // Validate required fields
      if (!university_name || !colg_id || !contact_no || !whatsapp_no || !email) {
        return res.status(400).json({ msg: 'All required fields must be filled' });
      }
      
      // Check if college ID already exists
      db.query('SELECT id FROM programs WHERE colg_id = ?', [colg_id], (err, results) => {
        if (err) {
          console.error('Error checking college ID:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (results.length > 0) {
          return res.status(409).json({ msg: 'College ID already exists' });
        }
        
        // Create a placeholder program with college information
        const query = `
          INSERT INTO programs (
            university_name, colg_id, contact_no, whatsapp_no, email, 
            university_logo, status, course, course_name, specialization,
            eligibility, language, duration_value, duration_unit, 
            schedule_type, mode_of_program, price_amount, price_period,
            currency, deadline, description, total_seats, subjects,
            education_level
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const params = [
          university_name, colg_id, contact_no, whatsapp_no, email,
          university_logo ? university_logo.data : null, status,
          '', '', '', // Empty course, course_name, specialization
          '', 'ENGLISH', 1, 'months', // Default eligibility and language
          'weekdays', 'offline', 0, 'per_year', // Default schedule and pricing
          'INR', null, '', 0, '[]', 'undergraduate' // Default values
        ];
        
        db.query(query, params, (err, result) => {
          if (err) {
            console.error('Error adding college:', err);
            return res.status(500).json({ msg: 'Server error' });
          }
          
          res.status(201).json({ 
            msg: 'College added successfully',
            id: result.insertId
          });
        });
      });
    } catch (e) {
      console.error('Unexpected error in POST /colleges:', e);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // Update college endpoint

// In backend/routes/programs.js, modify the PUT /colleges/:colg_id endpoint

router.put('/colleges/:colg_id', (req, res) => {
  try {
    const { colg_id } = req.params;
    const { 
      university_name, 
      contact_no, 
      whatsapp_no, 
      email, 
      status 
    } = req.body;
    
    const university_logo = req.files ? req.files.university_logo : null;
    const keepLogo = req.body.keep_university_logo === 'true';
    
    // Validate required fields
    if (!university_name || !contact_no || !whatsapp_no || !email) {
      return res.status(400).json({ msg: 'All required fields must be filled' });
    }
    
    // Check if college exists
    db.query('SELECT id FROM programs WHERE colg_id = ? LIMIT 1', [colg_id], (err, results) => {
      if (err) {
        console.error('Error checking college:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ msg: 'College not found' });
      }
      
      // Update all programs for this college
      let setClauses = [
        'university_name = ?',
        'contact_no = ?',
        'whatsapp_no = ?',
        'email = ?'
      ];
      
      let params = [
        university_name,
        contact_no,
        whatsapp_no,
        email
      ];
      
      if (status) {
        setClauses.push('status = ?');
        params.push(status);
      }
      
      if (university_logo) {
        setClauses.push('university_logo = ?');
        params.push(university_logo.data);
      } else if (!keepLogo) {
        setClauses.push('university_logo = NULL');
      }
      
      params.push(colg_id);
      
      const query = `
        UPDATE programs 
        SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP 
        WHERE colg_id = ?
      `;
      
      db.query(query, params, (err, result) => {
        if (err) {
          console.error('Error updating college:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        // NEW: Update admin table with the same contact information
        const adminSetParts = [];
        const adminParams = [];
        
        if (contact_no) {
          adminSetParts.push('phone_no = ?');
          adminParams.push(contact_no);
        }
        if (email) {
          adminSetParts.push('email = ?');
          adminParams.push(email.toLowerCase());
        }
        
        if (adminSetParts.length > 0) {
          const updateAdminSql = `UPDATE admin SET ${adminSetParts.join(', ')} WHERE colg_id = ?`;
          adminParams.push(colg_id);
          
          db.query(updateAdminSql, adminParams, (err, adminRes) => {
            if (err) {
              console.error('Error updating admin records for colg_id:', err);
            }
          });
        }
        
        // Fetch updated programs to return them
        db.query('SELECT * FROM programs WHERE colg_id = ?', [colg_id], (err, updatedPrograms) => {
          if (err) {
            console.error('Error fetching updated programs:', err);
            return res.status(500).json({ msg: 'Server error' });
          }
          
          // Process the programs to include image data
          const processedPrograms = updatedPrograms.map(program => ({
            ...program,
            university_logo: program.university_logo ? 
              `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null
          }));
          
          res.json({ 
            msg: 'College updated successfully',
            updated_count: result.affectedRows,
            programs: processedPrograms
          });
        });
      });
    });
  } catch (e) {
    console.error('Unexpected error in PUT /colleges/:colg_id:', e);
    res.status(500).json({ msg: 'Server error' });
  }
});

  // Update the programs endpoint
  router.get('/debug/referral/:referral_id', (req, res) => {
    const referral_id = req.params.referral_id;
    db.query(
      'SELECT * FROM partners WHERE referral_id = ? AND status = "Active"',
      [referral_id],
      (err, partnerResults) => {
        if (err) {
          return res.status(500).json({ msg: 'Server error' });
        }
        if (partnerResults.length === 0) {
          return res.json({ referral_id, found: false, message: 'No active partner found with this referral ID' });
        }
        const partner = partnerResults[0];
        let collegeIds = [];
        try {
          const rawCommissions = partner.college_commissions;
          if (rawCommissions) {
            if (typeof rawCommissions === 'string') {
              try {
                const commissions = JSON.parse(rawCommissions);
                if (Array.isArray(commissions)) {
                  if (commissions.length > 0 && typeof commissions[0] === 'object') {
                    collegeIds = commissions
                      .map(item => item.colg_id || item.collegeId || item.id)
                      .filter(id => id && id.toString().trim() !== '');
                  } else {
                    collegeIds = commissions
                      .filter(id => id && id.toString().trim() !== '');
                  }
                } else if (commissions) {
                  collegeIds = [commissions.toString()].filter(id => id && id.trim() !== '');
                }
              } catch (e) {
                collegeIds = rawCommissions.split(',')
                  .map(id => id.trim())
                  .filter(id => id);
              }
            } else if (Array.isArray(rawCommissions)) {
              if (rawCommissions.length > 0 && typeof rawCommissions[0] === 'object') {
                collegeIds = rawCommissions
                  .map(item => item.colg_id || item.collegeId || item.id)
                  .filter(id => id && id.toString().trim() !== '');
              } else {
                collegeIds = rawCommissions
                  .filter(id => id && id.toString().trim() !== '');
              }
            } else if (rawCommissions) {
              collegeIds = [rawCommissions.toString()].filter(id => id && id.trim() !== '');
            }
          }
        } catch (e) {
          console.error('Error processing college_commissions:', e);
        }
        res.json({
          referral_id,
          found: true,
          partner: {
            id: partner.id,
            name: partner.name,
            status: partner.status
          },
          college_commissions_raw: partner.college_commissions,
          parsed_college_ids: collegeIds,
          programs_count: collegeIds.length
        });
      }
    );
  });

  router.get('/admin/programs', (req, res) => {
    const { university_name, course, specialization, mode_of_program, schedule_type, duration_unit, price_period, eligibility, language, deadline, colg_id, email, education_level } = req.query;
    let query = 'SELECT * FROM programs';
    const params = [];
    let conditions = [];
    
    if (university_name) {
      conditions.push('university_name LIKE ?');
      params.push(`%${university_name}%`);
    }
    if (course) {
      conditions.push('course = ?');
      params.push(course);
    }
    if (specialization) {
      conditions.push('specialization LIKE ?');
      params.push(`%${specialization}%`);
    }
    if (mode_of_program) {
      conditions.push('mode_of_program = ?');
      params.push(mode_of_program);
    }
    if (schedule_type) {
      conditions.push('schedule_type = ?');
      params.push(schedule_type);
    }
    if (duration_unit) {
      conditions.push('duration_unit = ?');
      params.push(duration_unit);
    }
    if (price_period) {
      conditions.push('price_period = ?');
      params.push(price_period);
    }
    if (eligibility) {
      conditions.push('eligibility LIKE ?');
      params.push(`%${eligibility}%`);
    }
    if (language) {
      conditions.push('language = ?');
      params.push(language);
    }
    if (deadline) {
      conditions.push('deadline = ?');
      params.push(deadline);
    }
    if (colg_id) {
      conditions.push('colg_id = ?');
      params.push(colg_id);
    }
    if (email) {
      conditions.push('email LIKE ?');
      params.push(`%${email}%`);
    }
    if (education_level) {
      conditions.push('education_level = ?');
      params.push(education_level);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    db.query(query, params, (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      
      const programs = results.map(program => ({
        ...program,
        course_image: program.course_image ? `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
        university_logo: program.university_logo ? `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null,
      }));
      
      res.json(programs);
    });
  });

  router.put('/programs/:id', (req, res) => {
    try {
      const { id } = req.params;
      console.log('Updating program with ID:', id);
      const fields = req.body;
      const course_image = req.files ? req.files.course_image : null;
      const university_logo = req.files ? req.files.university_logo : null;
      
      // Check if we should keep existing images
      const keepCourseImage = fields.keep_course_image === 'true';
      const keepUniversityLogo = fields.keep_university_logo === 'true';
      
      // Prepare dupFields
      const dupFields = {};
      if (fields.contact_no) dupFields.contact_no = fields.contact_no;
      if (fields.whatsapp_no) dupFields.whatsapp_no = fields.whatsapp_no;
      if (fields.email) dupFields.email = fields.email;
      
      // helper to proceed after determining sameCollegeId
      const proceedDuplicateCheck = (sameCollegeId) => {
        checkProgramDuplicates(dupFields, id, sameCollegeId || null, (err, conflicts) => {
          if (err) {
            console.error('Error checking duplicates before update:', err);
            return res.status(500).json({ msg: 'Server error' });
          }
          
          if (conflicts) {
            return res.status(409).json({ msg: 'Duplicate values found in programs', conflicts });
          }
          
          const allowed = new Set([
            'university_name','course','course_name','colg_id','specialization','contact_no','whatsapp_no','email',
            'duration_value','duration_unit','schedule_type','mode_of_program','price_amount','price_period','currency',
            'eligibility','language','deadline','description','status','total_seats','subjects','education_level'
          ]);
          
          let setClauses = [];
          let params = [];
          
          for (const key in fields) {
            if (!allowed.has(key)) continue;
            if (fields[key] !== undefined) {
              // Skip the keep_* flags as they're not database fields
              if (key.startsWith('keep_')) continue;
              
              // Special handling for subjects - stringify if array
              if (key === 'subjects') {
                if (Array.isArray(fields[key])) {
                  setClauses.push(`${key} = ?`);
                  params.push(JSON.stringify(fields[key]));
                } else if (typeof fields[key] === 'string') {
                  // Handle comma-separated string input
                  const subjectsArray = fields[key].split(',').map(s => s.trim()).filter(s => s);
                  setClauses.push(`${key} = ?`);
                  params.push(JSON.stringify(subjectsArray));
                } else {
                  setClauses.push(`${key} = ?`);
                  params.push(fields[key]);
                }
              } else {
                setClauses.push(`${key} = ?`);
                params.push(fields[key]);
              }
            }
          }
          
          // Only update image if a new one is provided
          if (course_image) {
            setClauses.push('course_image = ?');
            params.push(course_image.data);
          } else if (!keepCourseImage) {
            // Only set to NULL if explicitly requested
            setClauses.push('course_image = NULL');
          }
          
          if (university_logo) {
            setClauses.push('university_logo = ?');
            params.push(university_logo.data);
          } else if (!keepUniversityLogo) {
            // Only set to NULL if explicitly requested
            setClauses.push('university_logo = NULL');
          }
          
          if (setClauses.length === 0) {
            return res.status(400).json({ msg: 'No fields to update' });
          }
          
          const query = `
            UPDATE programs 
            SET ${setClauses.join(', ')}, updated_at = CURRENT_TIMESTAMP 
            WHERE id = ?
          `;
          
          params.push(id);
          
          console.log('Update query:', query);
          console.log('Update params:', params);
          
          db.query(query, params, (err) => {
            if (err) {
              console.error('Update program error:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            // Fetch the updated program to return it
            db.query('SELECT * FROM programs WHERE id = ?', [id], (err, results) => {
              if (err) {
                console.error('Fetch updated program error:', err);
                return res.status(500).json({ msg: 'Server error' });
              }
              
              if (results.length === 0) return res.status(404).json({ msg: 'Program not found' });
              
              const program = results[0];
              const programWithImages = {
                ...program,
                subjects: parseSubjects(program),
                course_image: program.course_image ? `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
                university_logo: program.university_logo ? `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null,
              };
              
              // If contact_no / whatsapp_no / email were provided in the update, sync across programs with same colg_id and update admin table
              const syncCols = {};
              if (fields.contact_no) syncCols.contact_no = fields.contact_no;
              if (fields.whatsapp_no) syncCols.whatsapp_no = fields.whatsapp_no;
              if (fields.email) syncCols.email = fields.email;
              
              if (Object.keys(syncCols).length > 0 && program.colg_id) {
                // Build SET clause
                const setParts = [];
                const setParams = [];
                
                if (syncCols.contact_no) {
                  setParts.push('contact_no = ?');
                  setParams.push(syncCols.contact_no);
                }
                if (syncCols.whatsapp_no) {
                  setParts.push('whatsapp_no = ?');
                  setParams.push(syncCols.whatsapp_no);
                }
                if (syncCols.email) {
                  setParts.push('email = ?');
                  setParams.push(syncCols.email.toLowerCase());
                }
                
                const updateProgramsSql = `UPDATE programs SET ${setParts.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE colg_id = ?`;
                setParams.push(program.colg_id);
                
                db.query(updateProgramsSql, setParams, (err, updateRes) => {
                  if (err) {
                    console.error('Error syncing programs for colg_id:', err);
                  }
                });
                
                // Update admin table: map contact_no -> phone_no, email -> email
                const adminSetParts = [];
                const adminParams = [];
                
                if (syncCols.contact_no) {
                  adminSetParts.push('phone_no = ?');
                  adminParams.push(syncCols.contact_no);
                }
                if (syncCols.email) {
                  adminSetParts.push('email = ?');
                  adminParams.push(syncCols.email.toLowerCase());
                }
                
                if (adminSetParts.length > 0) {
                  const updateAdminSql = `UPDATE admin SET ${adminSetParts.join(', ')} WHERE colg_id = ?`;
                  adminParams.push(program.colg_id);
                  
                  db.query(updateAdminSql, adminParams, (err, adminRes) => {
                    if (err) {
                      console.error('Error updating admin records for colg_id:', err);
                    }
                  });
                }
              }
              
              res.json(programWithImages);
            });
          });
        });
      };
      
      // Determine sameCollegeId: prefer provided colg_id in request body, otherwise fetch from DB
      if (dupFields && Object.keys(dupFields).length > 0) {
        if (fields.colg_id) {
          proceedDuplicateCheck(fields.colg_id);
        } else {
          // fetch existing program colg_id
          db.query('SELECT colg_id FROM programs WHERE id = ?', [id], (err, rows) => {
            if (err) {
              console.error('Error fetching program colg_id for duplicate check:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            const existingColgId = rows && rows[0] ? rows[0].colg_id : null;
            proceedDuplicateCheck(existingColgId);
          });
        }
      } else {
        // no duplicate-sensitive fields, proceed directly with update logic
        proceedDuplicateCheck(null);
      }
    } catch (e) {
      console.error('Unexpected error in PUT /programs/:id:', e);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  const parseSubjects = (program) => {
    if (program.subjects) {
      // If it's already an array, return it
      if (Array.isArray(program.subjects)) {
        return program.subjects;
      }
      
      // If it's a string, try to parse as JSON
      if (typeof program.subjects === 'string') {
        try {
          const parsed = JSON.parse(program.subjects);
          // If the parsed result is an array, return it
          if (Array.isArray(parsed)) {
            return parsed;
          }
          // Otherwise, return as a single element array
          return [parsed];
        } catch (e) {
          // If parsing fails, treat as comma-separated values
          return program.subjects.split(',').map(s => s.trim()).filter(s => s);
        }
      }
      
      // If it's not a string and not an array, return as single element array
      return [program.subjects];
    }
    return [];
  };

  // Fetch unique university names (only active programs) - FIXED VERSION
  router.get('/programs/university-names', (req, res) => {
    const { course, specialization, referral_id } = req.query;
    let query = 'SELECT DISTINCT university_name FROM programs WHERE status = "Active"';
    const params = [];
    
    // Only handle referral_id if it exists and is not empty
    if (referral_id && referral_id.trim() !== '') {
      getCollegeIdsForReferral(referral_id, (err, collegeIds) => {
        if (err) {
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (collegeIds.length > 0) {
          query += ' AND colg_id IN (?)';
          params.push(collegeIds);
        } else {
          // FIXED: If referral_id is provided but no collegeIds found, add a condition that returns no results
          query += ' AND 1=0';
          console.log(`No college IDs found for referral_id: ${referral_id}. Adding condition 1=0 to return no results.`);
        }
        
        applyOtherFilters();
      });
    } else {
      applyOtherFilters();
    }
    
    function applyOtherFilters() {
      if (course) {
        query += ' AND course = ?';
        params.push(course);
      }
      if (specialization) {
        query += ' AND specialization = ?';
        params.push(specialization);
      }
      
      db.query(query, params, (err, results) => {
        if (err) {
          return res.status(500).json({ msg: 'Server error' });
        }
        res.json(results.map(row => row.university_name));
      });
    }
  });

  // Fetch unique courses (only active programs)
  router.get('/programs/courses', (req, res) => {
    // Accept either `university` or `university_name` (frontend may use either)
    const { university, university_name, specialization, referral_id } = req.query;
    const selectedUniversity = (university_name || university || '').trim();
    
    let query = 'SELECT DISTINCT course FROM programs WHERE status = "Active"';
    const params = [];
    
    // Only handle referral_id if it exists and is not empty
    if (referral_id && referral_id.trim() !== '') {
      getCollegeIdsForReferral(referral_id, (err, collegeIds) => {
        if (err) {
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (collegeIds.length > 0) {
          query += ' AND colg_id IN (?)';
          params.push(collegeIds);
        } else {
          // If referral_id provided but no college ids found, return no results
          query += ' AND 1=0';
        }
        
        applyOtherFilters();
      });
    } else {
      applyOtherFilters();
    }
    
    function applyOtherFilters() {
      if (selectedUniversity) {
        query += ' AND university_name = ?';
        params.push(selectedUniversity);
      }
      if (specialization) {
        query += ' AND specialization = ?';
        params.push(specialization);
      }
      
      db.query(query, params, (err, results) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.json(results.map(row => row.course));
      });
    }
  });

  // Fetch unique specializations (only active programs)
  router.get('/programs/specializations', (req, res) => {
    // Accept either `university` or `university_name` from frontend
    const { university, university_name, course, referral_id } = req.query;
    const selectedUniversity = (university_name || university || '').trim();
    
    let query = 'SELECT DISTINCT specialization FROM programs WHERE status = "Active" AND specialization IS NOT NULL';
    const params = [];
    
    // referral_id filtering (if provided)
    if (referral_id && referral_id.trim() !== '') {
      getCollegeIdsForReferral(referral_id, (err, collegeIds) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        
        if (collegeIds.length > 0) {
          query += ' AND colg_id IN (?)';
          params.push(collegeIds);
        } else {
          query += ' AND 1=0';
        }
        
        applyOtherFilters();
      });
    } else {
      applyOtherFilters();
    }
    
    function applyOtherFilters() {
      if (selectedUniversity) {
        query += ' AND university_name = ?';
        params.push(selectedUniversity);
      }
      if (course) {
        query += ' AND course = ?';
        params.push(course);
      }
      
      db.query(query, params, (err, results) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.json(results.map(row => row.specialization));
      });
    }
  });

  router.post('/programs', (req, res) => {
    try {
      const { 
        university_name, course, course_name, colg_id, specialization, 
        contact_no, whatsapp_no, email, duration_value, duration_unit, 
        schedule_type, mode_of_program, price_amount, price_period, 
        currency, eligibility, language, deadline, description, 
        status = 'Active', total_seats = 50, subjects, education_level = 'undergraduate' 
      } = req.body;
      
      const course_image = req.files ? req.files.course_image : null;
      const university_logo = req.files ? req.files.university_logo : null;
      
      if (!university_name || !course || !course_name || !contact_no || !whatsapp_no || !duration_value || !price_amount) {
        return res.status(400).json({ msg: 'All required fields must be filled' });
      }
      
      // Parse subjects if provided
      let parsedSubjects = [];
      if (subjects) {
        if (Array.isArray(subjects)) {
          parsedSubjects = subjects;
        } else if (typeof subjects === 'string') {
          try {
            // Try to parse as JSON first
            const parsed = JSON.parse(subjects);
            if (Array.isArray(parsed)) {
              parsedSubjects = parsed;
            } else {
              // If it's not an array, treat as comma-separated
              parsedSubjects = subjects.split(',').map(s => s.trim()).filter(s => s);
            }
          } catch (e) {
            // If JSON parsing fails, treat as comma-separated
            parsedSubjects = subjects.split(',').map(s => s.trim()).filter(s => s);
          }
        }
        
        if (!Array.isArray(parsedSubjects)) {
          return res.status(400).json({ msg: 'Subjects must be an array or comma-separated string' });
        }
      }
      
      const query = `
        INSERT INTO programs (
          university_name, course, course_name, colg_id, specialization, 
          contact_no, whatsapp_no, email, course_image, university_logo, 
          duration_value, duration_unit, schedule_type, mode_of_program, 
          price_amount, price_period, currency, eligibility, language, 
          deadline, description, status, total_seats, subjects, education_level
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      const params = [
        university_name, course, course_name, colg_id || null, specialization || null,
        contact_no, whatsapp_no, email || null,
        course_image ? course_image.data : null,
        university_logo ? university_logo.data : null,
        parseInt(duration_value), duration_unit, schedule_type, mode_of_program,
        parseFloat(price_amount), price_period, currency,
        eligibility || null, language || null, deadline || null,
        description || null, status, parseInt(total_seats),
        JSON.stringify(parsedSubjects),
        education_level // Ensure education_level is properly included
      ];
      
      db.query(query, params, (err, result) => {
        if (err) {
          console.error('Insert program error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        const insertedId = result.insertId;
        
        db.query('SELECT * FROM programs WHERE id = ?', [insertedId], (err, results) => {
          if (err) {
            console.error('Fetch inserted program error:', err);
            return res.status(500).json({ msg: 'Server error' });
          }
          
          const program = results[0];
          const programWithImages = {
            ...program,
            subjects: parseSubjects(program),
            course_image: program.course_image ? `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
            university_logo: program.university_logo ? `data:image/jpeg;base64,${program.university_logo.toString('base64')}` : null,
          };
          
          res.status(201).json(programWithImages);
        });
      });
    } catch (e) {
      console.error('Unexpected error in POST /programs:', e);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // Delete program
  router.delete('/programs/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('DELETE FROM programs WHERE id = ?', [id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (result.affectedRows === 0) return res.status(404).json({ msg: 'Program not found' });
      res.json({ msg: 'Program deleted successfully' });
    });
  });

  // Update program status
  router.put('/programs/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status || !['Active', 'On Hold'].includes(status)) {
      return res.status(400).json({ msg: 'Invalid status' });
    }
    
    const sql = 'UPDATE programs SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    
    db.query(sql, [status, id], (err, result) => {
      if (err) {
        return res.status(500).json({ msg: 'Server error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: 'Program not found' });
      }
      res.json({ msg: 'Status updated successfully' });
    });
  });

  // Hold/unhold all programs for a specific college
  router.put('/programs/college/:colg_id/hold', (req, res) => {
    const { colg_id } = req.params;
    const { status } = req.body;
    
    if (!status || !['Active', 'On Hold'].includes(status)) {
      return res.status(400).json({ msg: 'Invalid status. Must be "Active" or "On Hold"' });
    }
    
    if (!colg_id) {
      return res.status(400).json({ msg: 'College ID is required' });
    }
    
    const sql = 'UPDATE programs SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE colg_id = ?';
    
    db.query(sql, [status, colg_id], (err, result) => {
      if (err) {
        console.error('Error updating college programs:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ msg: 'No programs found for this college' });
      }
      res.json({ 
        msg: `Successfully updated ${result.affectedRows} programs to ${status}`,
        updated_count: result.affectedRows,
        status: status 
      });
    });
  });

  // Fetch distinct active colleges
  router.get('/colleges', (req, res) => {
    const query = `
      SELECT DISTINCT colg_id, university_name 
      FROM programs 
      WHERE status = "Active" AND colg_id IS NOT NULL 
      ORDER BY university_name
    `;
    
    db.query(query, (err, results) => {
      if (err) {
        return res.status(500).json({ success: false, msg: 'Server error' });
      }
      
      // Transform the results to have id and name properties
      const colleges = results.map(row => ({
        id: row.colg_id,
        name: row.university_name
      }));
      
      res.json({ success: true, colleges });
    });
  });

  // Fetch distinct courses for a college
  router.get('/admin/courses', (req, res) => {
    const { colg_id } = req.query;
    
    if (!colg_id) {
      return res.status(400).json({ msg: 'College ID is required' });
    }
    
    const query = 'SELECT DISTINCT course FROM programs WHERE colg_id = ? AND course IS NOT NULL';
    
    db.query(query, [colg_id], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.course));
    });
  });

  // Fetch distinct specializations for a college
  router.get('/admin/specializations', (req, res) => {
    const { colg_id } = req.query;
    
    if (!colg_id) {
      return res.status(400).json({ msg: 'College ID is required' });
    }
    
    const query = 'SELECT DISTINCT specialization FROM programs WHERE colg_id = ? AND specialization IS NOT NULL';
    
    db.query(query, [colg_id], (err, results) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json(results.map(row => row.specialization));
    });
  });

  // GET /api/enrollments?email=...
  router.get('/enrollments', (req, res) => {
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

  // Get enrollment count for a course
  router.get('/enrollments/count', (req, res) => {
    const { course_id } = req.query;
    
    if (!course_id) {
      return res.status(400).json({ msg: 'Course ID is required' });
    }
    
    const query = `
      SELECT COUNT(*) as count 
      FROM enroll 
      WHERE course_id = ? AND paid_status = 'paid'
    `;
    
    db.query(query, [course_id], (err, results) => {
      if (err) {
        console.error('Error fetching enrollment count:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json({ count: results[0].count });
    });
  });

  // Returns: { email, name, colg_id } for the admin of the given college
  router.get('/admin-email', (req, res) => {
    const { colg_id } = req.query;
    
    if (!colg_id) return res.status(400).json({ msg: 'colg_id is required' });
    
    db.query(
      'SELECT email, name, colg_id FROM admin WHERE colg_id = ? LIMIT 1',
      [colg_id],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ msg: 'Server error' });
        }
        if (!rows || rows.length === 0) {
          return res.status(404).json({ msg: 'Admin not found for this college' });
        }
        res.json(rows[0]);
      }
    );
  });

  // Add these routes inside module.exports = (db) => {
  // ... (your existing routes)

  // Check for duplicate contact number
  router.get('/api/programs/check-contact', (req, res) => {
    const { contact_no, exclude_id } = req.query;
    
    if (!contact_no) {
      return res.status(400).json({ msg: 'Contact number is required' });
    }
    
    let query = 'SELECT id, university_name, course_name FROM programs WHERE contact_no = ?';
    const params = [contact_no];
    
    if (exclude_id) {
      query += ' AND id != ?';
      params.push(exclude_id);
    }
    
    db.query(query, params, (err, results) => {
      if (err) {
        return res.status(500).json({ msg: 'Server error' });
      }
      
      res.json({ exists: results.length > 0, programs: results });
    });
  });

  // Check for duplicate WhatsApp number
  router.get('/api/programs/check-whatsapp', (req, res) => {
    const { whatsapp_no, exclude_id } = req.query;
    
    if (!whatsapp_no) {
      return res.status(400).json({ msg: 'WhatsApp number is required' });
    }
    
    let query = 'SELECT id, university_name, course_name FROM programs WHERE whatsapp_no = ?';
    const params = [whatsapp_no];
    
    if (exclude_id) {
      query += ' AND id != ?';
      params.push(exclude_id);
    }
    
    db.query(query, params, (err, results) => {
      if (err) {
        return res.status(500).json({ msg: 'Server error' });
      }
      
      res.json({ exists: results.length > 0, programs: results });
    });
  });

  // Check for duplicate email
  router.get('/api/programs/check-email', (req, res) => {
    const { email, exclude_id } = req.query;
    
    if (!email) {
      return res.status(400).json({ msg: 'Email is required' });
    }
    
    let query = 'SELECT id, university_name, course_name FROM programs WHERE email = ?';
    const params = [email];
    
    if (exclude_id) {
      query += ' AND id != ?';
      params.push(exclude_id);
    }
    
    db.query(query, params, (err, results) => {
      if (err) {
        return res.status(500).json({ msg: 'Server error' });
      }
      
      res.json({ exists: results.length > 0, programs: results });
    });
  });



  // In your programs router, update the programs endpoint
router.get('/programs', (req, res) => {
  // accept both university_name and alias 'university'
  let { 
    university_name, 
    course, 
    specialization, 
    mode_of_program, 
    schedule_type, 
    duration_unit, 
    price_period, 
    eligibility, 
    language, 
    deadline, 
    colg_id, 
    email,
    referral_id,
    education_level // Add education_level filter
  } = req.query;
  if ((!university_name || university_name.trim() === '') && req.query.university) {
    university_name = req.query.university;
  }
    
    let query = 'SELECT * FROM programs';
    const params = [];
    let conditions = [];
    
    conditions.push('status = "Active"');
    
    // Handle referral_id filtering
    if (referral_id && referral_id.trim() !== '') {
      getCollegeIdsForReferral(referral_id, (err, collegeIds) => {
        if (err) {
          console.error('Error getting college IDs for referral:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (collegeIds.length > 0) {
          conditions.push('colg_id IN (?)');
          params.push(collegeIds);
        } else {
          conditions.push('1=0');
          console.log(`No college IDs found for referral_id: ${referral_id}. Adding condition 1=0 to return no results.`);
        }
        
        applyOtherFilters();
      });
    } else {
      applyOtherFilters();
    }
    
    function applyOtherFilters() {
      if (university_name) {
        conditions.push('university_name LIKE ?');
        params.push(`%${university_name}%`);
      }
      if (course) {
        conditions.push('course = ?');
        params.push(course);
      }
      if (specialization) {
        conditions.push('specialization LIKE ?');
        params.push(`%${specialization}%`);
      }
      if (mode_of_program) {
        conditions.push('mode_of_program = ?');
        params.push(mode_of_program);
      }
      if (schedule_type) {
        conditions.push('schedule_type = ?');
        params.push(schedule_type);
      }
      if (duration_unit) {
        conditions.push('duration_unit = ?');
        params.push(duration_unit);
      }
      if (price_period) {
        conditions.push('price_period = ?');
        params.push(price_period);
      }
      if (eligibility) {
        conditions.push('eligibility LIKE ?');
        params.push(`%${eligibility}%`);
      }
      if (language) {
        conditions.push('language = ?');
        params.push(language);
      }
      if (deadline) {
        conditions.push('deadline = ?');
        params.push(deadline);
      }
      if (colg_id) {
        conditions.push('colg_id = ?');
        params.push(colg_id);
      }
      if (email) {
        conditions.push('email LIKE ?');
        params.push(`%${email}%`);
      }
      if (education_level) { // Add education_level filter
        conditions.push('education_level = ?');
        params.push(education_level);
      }
      
      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
      
      db.query(query, params, (err, results) => {
        if (err) {
          return res.status(500).json({ msg: 'Server error' });
        }
        
        // Create a map to store university logos by university name
        const universityLogos = {};
        
        // First pass: collect all available university logos
        results.forEach(program => {
          if (program.university_logo && program.university_logo.length > 0 && 
              program.university_logo.toString('base64').replace(/[^a-zA-Z0-9]/g, '').length > 10) {
            if (!universityLogos[program.university_name]) {
              universityLogos[program.university_name] = `data:image/jpeg;base64,${program.university_logo.toString('base64')}`;
            }
          }
        });
        
        // If we don't have logos for some universities, fetch them separately
        const universitiesWithoutLogos = [...new Set(results
          .filter(program => !universityLogos[program.university_name])
          .map(program => program.university_name))];
        
        if (universitiesWithoutLogos.length > 0) {
          const logoQuery = `
            SELECT DISTINCT university_name, university_logo 
            FROM programs 
            WHERE university_name IN (?) AND university_logo IS NOT NULL AND university_logo != ''
          `;
          
          db.query(logoQuery, [universitiesWithoutLogos], (err, logoResults) => {
            if (err) {
              console.error('Error fetching university logos:', err);
            } else {
              logoResults.forEach(row => {
                if (row.university_logo && row.university_logo.length > 0 && 
                    row.university_logo.toString('base64').replace(/[^a-zA-Z0-9]/g, '').length > 10) {
                  universityLogos[row.university_name] = `data:image/jpeg;base64,${row.university_logo.toString('base64')}`;
                }
              });
            }
            
            // Process programs with logo fallback
            processProgramsWithLogos(results, universityLogos, res);
          });
        } else {
          // Process programs with existing logos
          processProgramsWithLogos(results, universityLogos, res);
        }
      });
    }
  });

  // Helper function to process programs with logo fallback
  function processProgramsWithLogos(results, universityLogos, res) {
    const programs = results.map(program => {
      const programData = {
        ...program,
        course_image: program.course_image && program.course_image.length > 0 ? 
          `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
      };
      
      // Use the program's own logo if available, otherwise use the university logo from the map
      if (program.university_logo && program.university_logo.length > 0 && 
          program.university_logo.toString('base64').replace(/[^a-zA-Z0-9]/g, '').length > 10) {
        programData.university_logo = `data:image/jpeg;base64,${program.university_logo.toString('base64')}`;
      } else if (universityLogos[program.university_name]) {
        programData.university_logo = universityLogos[program.university_name];
      } else {
        programData.university_logo = null;
      }
      
      return programData;
    });
    
    res.json(programs);
  }

  // Add this endpoint to get university logo by university name
  router.get('/programs/university-logo', (req, res) => {
    const { university_name } = req.query;
    
    if (!university_name) {
      return res.status(400).json({ msg: 'University name is required' });
    }
    
    const query = `
      SELECT university_logo 
      FROM programs 
      WHERE university_name = ? AND university_logo IS NOT NULL AND university_logo != '' 
      LIMIT 1
    `;
    
    db.query(query, [university_name], (err, results) => {
      if (err) {
        return res.status(500).json({ msg: 'Server error' });
      }
      
      if (results.length === 0) {
        return res.json({ logo: null });
      }
      
      const logo = results[0].university_logo;
      
      if (logo && logo.length > 0) {
        return res.json({ logo: `data:image/jpeg;base64,${logo.toString('base64')}` });
      } else {
        return res.json({ logo: null });
      }
    });
  });


// In backend/routes/programs.js, add this endpoint
router.get('/programs/college-logo/:colg_id', (req, res) => {
  const { colg_id } = req.params;
  
  if (!colg_id) {
    return res.status(400).json({ msg: 'College ID is required' });
  }
  
  const query = `
    SELECT university_logo, university_name 
    FROM programs 
    WHERE colg_id = ? AND university_logo IS NOT NULL AND university_logo != '' 
    ORDER BY id DESC
    LIMIT 1
  `;
  
  db.query(query, [colg_id], (err, results) => {
    if (err) {
      console.error('Error fetching college logo:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    
    if (results.length === 0) {
      return res.json({ logo: null, university_name: null });
    }
    
    const logo = results[0].university_logo;
    const university_name = results[0].university_name;
    
    if (logo && logo.length > 0) {
      return res.json({ 
        logo: `data:image/jpeg;base64,${logo.toString('base64')}`,
        university_name: university_name
      });
    } else {
      return res.json({ logo: null, university_name: university_name });
    }
  });
});

  const checkProgramDuplicates = (fields = {}, excludeId = null, sameCollegeId = null, callback) => {
    const conditions = [];
    const params = [];
    
    if (fields.contact_no) {
      conditions.push('contact_no = ?');
      params.push(fields.contact_no);
    }
    if (fields.whatsapp_no) {
      conditions.push('whatsapp_no = ?');
      params.push(fields.whatsapp_no);
    }
    if (fields.email) {
      conditions.push('LOWER(email) = ?');
      params.push(String(fields.email).toLowerCase());
    }
    
    if (conditions.length === 0) return callback(null, null);
    
    let sql = `SELECT id, contact_no, whatsapp_no, email, colg_id FROM programs WHERE (${conditions.join(' OR ')})`;
    
    if (excludeId) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }
    
    db.query(sql, params, (err, results) => {
      if (err) return callback(err);
      
      if (!results || results.length === 0) return callback(null, null);
      
      // find which fields conflict but IGNORE rows that belong to the same college (sameCollegeId)
      const conflicts = [];
      
      for (const row of results) {
        // If sameCollegeId provided and matches this row's colg_id, skip as allowed duplicate
        if (sameCollegeId != null && String(row.colg_id) === String(sameCollegeId)) {
          continue;
        }
        
        if (fields.contact_no && row.contact_no === fields.contact_no)
          conflicts.push({ field: 'contact_no', id: row.id, colg_id: row.colg_id });
        if (fields.whatsapp_no && row.whatsapp_no === fields.whatsapp_no)
          conflicts.push({ field: 'whatsapp_no', id: row.id, colg_id: row.colg_id });
        if (fields.email && row.email && row.email.toLowerCase() === String(fields.email).toLowerCase())
          conflicts.push({ field: 'email', id: row.id, colg_id: row.colg_id });
      }
      
      callback(null, conflicts.length ? conflicts : null);
    });
  };

  

  // New endpoint: real-time uniqueness check (accepts optional colg_id)
  router.get('/programs/check-unique', (req, res) => {
    const { contact_no, whatsapp_no, email, exclude_id, colg_id } = req.query;
    
    const fields = {};
    if (contact_no) fields.contact_no = contact_no;
    if (whatsapp_no) fields.whatsapp_no = whatsapp_no;
    if (email) fields.email = email;
    
    // pass colg_id so backend can allow duplicates within same college
    checkProgramDuplicates(fields, exclude_id || null, colg_id || null, (err, conflicts) => {
      if (err) {
        console.error('Error checking program duplicates:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      if (conflicts) {
        return res.status(409).json({ exists: true, conflicts });
      }
      
      res.json({ exists: false });
    });
  });

   // Add this endpoint to serve university JS files from the project folder (src/universities)
  router.get('/university-files/:slug', (req, res) => {
    try {
      const slug = req.params.slug;
      const baseDir = path.join(__dirname, '..', '..', 'src', 'UniversityInfo');
      
      // Mapping table: normalize university names/slugs to exact filenames
      const universityFileMap = {
        'dr-dy-patil-vidyapeeth': 'DPU_Info.js',
        'dpu-dr-dy-patil-vidyapeeth': 'DPU_Info.js',  // NEW: Full slug mapping
        'dpu': 'DPU_Info.js',
        'dy-patil': 'DPU_Info.js',
        'upes': 'UPES.js',
        'university-of-petroleum-and-energy-studies': 'UPES.js',
        // Add more mappings as needed
        // 'university-name-slug': 'UniversityFileName.js'
      };

      // Get the mapped filename, or try the slug as-is
      const filename = universityFileMap[slug.toLowerCase()] || `${slug}.js`;
      
      // Try common locations: filename, slug/index.js, slug/filename
      const candidates = [
        path.join(baseDir, filename),
        path.join(baseDir, slug, 'index.js'),
        path.join(baseDir, slug, filename)
      ];

      for (const filePath of candidates) {
        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          console.log(`Serving university file: ${filePath}`);
          return res.type('application/javascript').sendFile(filePath);
        }
      }
      
      console.log(`University file not found for slug: ${slug}. Tried candidates:`, candidates);
      return res.status(404).json({ msg: 'University file not found', slug, candidates: candidates.map(c => c.split('/').pop()) });
    } catch (e) {
      console.error('Error serving university file:', e);
      return res.status(500).json({ msg: 'Server error', error: e.message });
    }
  });


   // Fetch all distinct courses (active programs)
  router.get('/admin/all-courses', (req, res) => {
    const query = `
      SELECT DISTINCT course, course_name 
      FROM programs 
      WHERE status = "Active" AND course IS NOT NULL
      ORDER BY course
    `;
    
    db.query(query, (err, results) => {
      if (err) {
        console.error('Error fetching all courses:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      // Transform results to include both course code and name
      const courses = results.map(row => ({
        course: row.course,
        course_name: row.course_name
      }));
      
      res.json(courses);
    });
  });

  // Fetch all distinct specializations (active programs)
  router.get('/admin/all-specializations', (req, res) => {
    const query = `
      SELECT DISTINCT specialization 
      FROM programs 
      WHERE status = "Active" AND specialization IS NOT NULL
      ORDER BY specialization
    `;
    
    db.query(query, (err, results) => {
      if (err) {
        console.error('Error fetching all specializations:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      // Extract just the specialization names
      const specializations = results.map(row => row.specialization);
      
      res.json(specializations);
    });
  });

  // Add this to your admin routes file
router.put('/change-password', async (req, res) => {
  try {
    const { colg_id, newPassword } = req.body;
    
    if (!colg_id || !newPassword) {
      return res.status(400).json({ msg: 'College ID and new password are required' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ msg: 'Password must be at least 6 characters' });
    }
    
    // Hash the password
    const bcrypt = require('bcryptjs');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    // Update the admin password
    db.query(
      'UPDATE admin SET password = ? WHERE colg_id = ?',
      [hashedPassword, colg_id],
      (err, result) => {
        if (err) {
          console.error('Error updating password:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (result.affectedRows === 0) {
          return res.status(404).json({ msg: 'Admin not found for this college' });
        }
        
        res.json({ msg: 'Password updated successfully' });
      }
    );
  } catch (error) {
    console.error('Error in change-password endpoint:', error);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Fetch programs for a specific university
router.get('/programs/university/:university_name', (req, res) => {
  const { university_name } = req.params;
  const { 
    course, 
    specialization, 
    mode_of_program, 
    schedule_type, 
    duration_unit, 
    price_period, 
    eligibility, 
    language, 
    deadline, 
    colg_id, 
    email,
    referral_id,
    education_level 
  } = req.query;
  
  let query = 'SELECT * FROM programs';
  const params = [];
  let conditions = [];
  
  conditions.push('status = "Active"');
  if (referral_id && referral_id.trim() !== '') {
    getCollegeIdsForReferral(referral_id, (err, collegeIds) => {
      if (err) {
        console.error('Error getting college IDs for referral:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      if (collegeIds.length > 0) {
        conditions.push('colg_id IN (?)');
        params.push(collegeIds);
      } else {
        conditions.push('1=0');
        console.log(`No college IDs found for referral_id: ${referral_id}. Adding condition 1=0 to return no results.`);
      }
      
      applyOtherFilters();
    });
  } else {
    applyOtherFilters();
  }
  
  function applyOtherFilters() {
    // Add university name filter from URL parameter
    if (university_name) {
      conditions.push('university_name LIKE ?');
      params.push(`%${university_name}%`);
    }
    
    if (course) {
      conditions.push('course = ?');
      params.push(course);
    }
    if (specialization) {
      conditions.push('specialization LIKE ?');
      params.push(`%${specialization}%`);
    }
    if (mode_of_program) {
      conditions.push('mode_of_program = ?');
      params.push(mode_of_program);
    }
    if (schedule_type) {
      conditions.push('schedule_type = ?');
      params.push(schedule_type);
    }
    if (duration_unit) {
      conditions.push('duration_unit = ?');
      params.push(duration_unit);
    }
    if (price_period) {
      conditions.push('price_period = ?');
      params.push(price_period);
    }
    if (eligibility) {
      conditions.push('eligibility LIKE ?');
      params.push(`%${eligibility}%`);
    }
    if (language) {
      conditions.push('language = ?');
      params.push(language);
    }
    if (deadline) {
      conditions.push('deadline = ?');
      params.push(deadline);
    }
    if (colg_id) {
      conditions.push('colg_id = ?');
      params.push(colg_id);
    }
    if (email) {
      conditions.push('email LIKE ?');
      params.push(`%${email}%`);
    }
    if (education_level) {
      conditions.push('education_level = ?');
      params.push(education_level);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    db.query(query, params, (err, results) => {
      if (err) {
        return res.status(500).json({ msg: 'Server error' });
      }
      const universityLogos = {};
      
      // First pass: collect all available university logos
      results.forEach(program => {
        if (program.university_logo && program.university_logo.length > 0 && 
            program.university_logo.toString('base64').replace(/[^a-zA-Z0-9]/g, '').length > 10) {
          if (!universityLogos[program.university_name]) {
            universityLogos[program.university_name] = `data:image/jpeg;base64,${program.university_logo.toString('base64')}`;
          }
        }
      });
      const universitiesWithoutLogos = [...new Set(results
        .filter(program => !universityLogos[program.university_name])
        .map(program => program.university_name))];
      
      if (universitiesWithoutLogos.length > 0) {
        const logoQuery = `
          SELECT DISTINCT university_name, university_logo 
          FROM programs 
          WHERE university_name IN (?) AND university_logo IS NOT NULL AND university_logo != ''
        `;
        
        db.query(logoQuery, [universitiesWithoutLogos], (err, logoResults) => {
          if (err) {
            console.error('Error fetching university logos:', err);
          } else {
            logoResults.forEach(row => {
              if (row.university_logo && row.university_logo.length > 0 && 
                  row.university_logo.toString('base64').replace(/[^a-zA-Z0-9]/g, '').length > 10) {
                universityLogos[row.university_name] = `data:image/jpeg;base64,${row.university_logo.toString('base64')}`;
              }
            });
          }
          processProgramsWithLogos(results, universityLogos, res);
        });
      } else {
        processProgramsWithLogos(results, universityLogos, res);
      }
    });
  }
});

function processProgramsWithLogos(results, universityLogos, res) {
  const programs = results.map(program => {
    const programData = {
      ...program,
      course_image: program.course_image && program.course_image.length > 0 ? 
        `data:image/jpeg;base64,${program.course_image.toString('base64')}` : null,
    };
    
    // Use the program's own logo if available, otherwise use the university logo from the map
    if (program.university_logo && program.university_logo.length > 0 && 
        program.university_logo.toString('base64').replace(/[^a-zA-Z0-9]/g, '').length > 10) {
      programData.university_logo = `data:image/jpeg;base64,${program.university_logo.toString('base64')}`;
    } else if (universityLogos[program.university_name]) {
      programData.university_logo = universityLogos[program.university_name];
    } else {
      programData.university_logo = null;
    }
    
    return programData;
  });
  
  res.json(programs);
}

  return router;
};