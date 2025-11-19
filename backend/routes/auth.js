const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const nodemailer = require('nodemailer');
const crypto = require('crypto');

module.exports = (db) => {
  const router = express.Router();
  
  // Session store setup
  const sessionStore = new MySQLStore({
    expiration: 1000 * 60 * 60 * 12, // 12 hours
    checkExpirationInterval: 1000 * 60 * 1, // Check every 1 hr
    clearExpired: true,
  }, db);
  
  // Session middleware
  const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true
    }
  });
  
  router.use(sessionMiddleware);
  
  // Admin authentication middleware
  const requireAdminAuth = (req, res, next) => {
    if (req.session && req.session.adminId) {
      // Verify the admin still exists in database
      db.query('SELECT id FROM admin WHERE id = ? AND is_verified = 1', [req.session.adminId], (err, results) => {
        if (err) {
          console.error('Database error in auth middleware:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          // Admin no longer exists, destroy session
          req.session.destroy((err) => {
            if (err) {
              console.error('Error destroying invalid session:', err);
            }
          });
          return res.status(401).json({ error: 'Unauthorized - admin no longer exists' });
        }
        
        // Admin exists, proceed
        next();
      });
    } else {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  };

  // Check session endpoint - UPDATED VERSION
  router.get('/admin/check-session', requireAdminAuth, (req, res) => {
    const adminId = req.session.adminId;
    
    // Check if admin still exists in database
    db.query('SELECT id FROM admin WHERE id = ? AND is_verified = 1', [adminId], (err, results) => {
      if (err) {
        console.error('Database error checking admin existence:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      // If admin doesn't exist or is not verified, session is invalid
      if (results.length === 0) {
        // Destroy the session since admin no longer exists
        req.session.destroy((err) => {
          if (err) {
            console.error('Error destroying invalid session:', err);
          }
        });
        return res.status(401).json({ active: false, error: 'Admin no longer exists' });
      }
      
      // Session and admin are valid
      res.json({ active: true });
    });
  });
  
  // Helper function to generate OTP
  const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };
  
  // Helper function to send OTP email
  const sendOTPEmail = async (email, otp) => {
    try {
      // Create a transporter object using SMTP transport
      const transporter = nodemailer.createTransport({
        service: 'gmail', // or your email service
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Your Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
            <h2 style="color: #333;">Email Verification</h2>
            <p>Thank you for registering. Please use the following OTP to verify your email address:</p>
            <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
              ${otp}
            </div>
            <p>This OTP will expire in 15 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
            <p>Thank you,<br>Your Team</p>
          </div>
        `
      };
      
      const info = await transporter.sendMail(mailOptions);
      console.log('Email sent: ', info.messageId);
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  };
  
  // Helper function to send OTP email for admin registration
  const sendAdminOTPEmail = async (email, otp) => {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Admin Registration Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
            <h2 style="color: #333;">Admin Registration Verification</h2>
            <p>Thank you for registering as an admin. Please use the following OTP to verify your email address:</p>
            <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
              ${otp}
            </div>
            <p>This OTP will expire in 15 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
            <p>Thank you,<br>Your Team</p>
          </div>
        `
      };
      
      const info = await transporter.sendMail(mailOptions);
      console.log('Admin OTP email sent: ', info.messageId);
      return true;
    } catch (error) {
      console.error('Error sending admin OTP email:', error);
      return false;
    }
  };

  // Helper function to send password reset email
  const sendPasswordResetEmail = async (email, otp) => {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Password Reset Request',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
            <h2 style="color: #333;">Password Reset</h2>
            <p>You requested to reset your password. Please use the following code to reset your password:</p>
            <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
              ${otp}
            </div>
            <p>This code will expire in 15 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
            <p>Thank you,<br>Your Team</p>
          </div>
        `
      };
      
      const info = await transporter.sendMail(mailOptions);
      console.log('Password reset email sent: ', info.messageId);
      return true;
    } catch (error) {
      console.error('Error sending password reset email:', error);
      return false;
    }
  };

  // Create password_resets table if it doesn't exist
  const createPasswordResetsTable = () => {
    return new Promise((resolve, reject) => {
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS password_resets (
          id INT AUTO_INCREMENT PRIMARY KEY,
          email VARCHAR(255) NOT NULL,
          token VARCHAR(100) NOT NULL,
          expires_at DATETIME NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE KEY (email)
        )
      `;
      
      db.query(createTableQuery, (err) => {
        if (err) {
          console.error('Error creating password_resets table:', err);
          return reject(err);
        }
        console.log('password_resets table created or already exists');
        resolve();
      });
    });
  };

  // Ensure students table has OTP columns and referral_id
  const ensureStudentsTableColumns = () => {
    return new Promise((resolve, reject) => {
      // First check if students table exists
      db.query(`
        SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'students'
      `, (err, results) => {
        if (err) {
          console.error('Error checking students table columns:', err);
          return reject(err);
        }
        
        const columns = results.map(col => col.COLUMN_NAME);
        const requiredColumns = [
          { name: 'otp', definition: 'VARCHAR(6) NULL' },
          { name: 'otp_expires', definition: 'DATETIME NULL' },
          { name: 'is_verified', definition: 'BOOLEAN DEFAULT 0' },
          { name: 'referral_id', definition: 'VARCHAR(50) NULL' },
          { name: 'session_token', definition: 'VARCHAR(100) NULL' } // Add session_token column
        ];
        
        const alterQueries = [];
        
        requiredColumns.forEach(col => {
          if (!columns.includes(col.name)) {
            alterQueries.push(`ALTER TABLE students ADD COLUMN ${col.name} ${col.definition}`);
          }
        });
        
        if (alterQueries.length === 0) {
          console.log('All required columns already exist in students table');
          return resolve();
        }
        
        // Execute all ALTER queries sequentially
        const executeQuery = (index) => {
          if (index >= alterQueries.length) {
            console.log('All columns added successfully');
            return resolve();
          }
          
          db.query(alterQueries[index], (err) => {
            if (err) {
              console.error(`Error executing query: ${alterQueries[index]}`, err);
              return reject(err);
            }
            console.log(`Executed: ${alterQueries[index]}`);
            executeQuery(index + 1);
          });
        };
        
        executeQuery(0);
      });
    });
  };
  
  // Ensure superadmin table has session_token column
  const ensureSuperadminTableColumns = () => {
    return new Promise((resolve, reject) => {
      // First check if superadmin table exists
      db.query(`
        SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'superadmin'
      `, (err, results) => {
        if (err) {
          console.error('Error checking superadmin table columns:', err);
          return reject(err);
        }

        const columns = results.map(col => col.COLUMN_NAME);
        const requiredColumns = [
          { name: 'session_token', definition: 'VARCHAR(100) NULL' }
        ];

        const alterQueries = [];

        requiredColumns.forEach(col => {
          if (!columns.includes(col.name)) {
            alterQueries.push(`ALTER TABLE superadmin ADD COLUMN ${col.name} ${col.definition}`);
          }
        });

        if (alterQueries.length === 0) {
          console.log('All required columns already exist in superadmin table');
          return resolve();
        }

        // Execute all ALTER queries sequentially
        const executeQuery = (index) => {
          if (index >= alterQueries.length) {
            console.log('All columns added successfully to superadmin table');
            return resolve();
          }

          db.query(alterQueries[index], (err) => {
            if (err) {
              console.error(`Error executing query: ${alterQueries[index]}`, err);
              return reject(err);
            }
            console.log(`Executed: ${alterQueries[index]}`);
            executeQuery(index + 1);
          });
        };

        executeQuery(0);
      });
    });
  };

  // Initialize tables
  createPasswordResetsTable()
    .then(() => ensureStudentsTableColumns())
    .then(() => ensureSuperadminTableColumns())
    .then(() => console.log('All tables verified'))
    .catch(err => console.error('Error ensuring tables:', err));

  // Add this endpoint to your auth router
  router.get('/check-email-existence', (req, res) => {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ msg: 'Email is required' });
    }
    
    // Normalize email to lowercase for case-insensitive comparison
    const normalizedEmail = email.toLowerCase();
    
    // Check if email exists in any of the tables
    const checkQuery = `
      SELECT 'superadmin' as role FROM superadmin WHERE email = ?
      UNION
      SELECT 'admin' as role FROM admin WHERE email = ?
      UNION
      SELECT 'partner' as role FROM partners WHERE email = ?
      UNION
      SELECT 'student' as role FROM students WHERE email = ?
    `;
    
    db.query(checkQuery, [normalizedEmail, normalizedEmail, normalizedEmail, normalizedEmail], (err, results) => {
      if (err) {
        console.error('Database error checking email existence:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      if (results.length > 0) {
        // Email exists in one of the tables
        return res.status(409).json({ 
          exists: true, 
          role: results[0].role,
          msg: `This email is already registered as a ${results[0].role}. Please use a different email.`
        });
      }
      
      // Email doesn't exist in any table
      res.json({ exists: false });
    });
  });
  
  // Register route with OTP and referral ID
  router.post('/student-send-otp', async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ msg: 'Email is required' });
      }
      
      // Check if email already exists in students table
      db.query('SELECT * FROM students WHERE email = ?', [email], async (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (results.length > 0) {
          return res.status(400).json({ msg: 'Email already registered' });
        }
        
        // Generate OTP
        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
        
        // Store OTP in the OTP table
        db.query(
          `INSERT INTO student_otps (email, otp, expires_at) 
           VALUES (?, ?, ?) 
           ON DUPLICATE KEY UPDATE otp = ?, expires_at = ?`,
          [email, otp, otpExpires, otp, otpExpires],
          async (err) => {
            if (err) {
              console.error('Error storing OTP:', err);
              return res.status(500).json({ msg: 'Failed to generate OTP' });
            }
            
            // Send OTP email
            const emailSent = await sendOTPEmail(email, otp);
            
            if (emailSent) {
              res.status(200).json({ 
                msg: 'OTP sent successfully. Please check your email.',
                emailSent: true
              });
            } else {
              res.status(500).json({ 
                msg: 'Failed to send OTP email. Please try again.',
                emailSent: false
              });
            }
          }
        );
      });
    } catch (error) {
      console.error('Unexpected error in send-otp:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // Verify OTP endpoint
  router.post('/student-verify-otp', (req, res) => {
    try {
      const { email, otp } = req.body;
      
      if (!email || !otp) {
        return res.status(400).json({ msg: 'Email and OTP are required' });
      }
      
      // Check if OTP exists and is valid
      db.query(
        'SELECT * FROM student_otps WHERE email = ? AND otp = ? AND expires_at > NOW()',
        [email, otp],
        (err, results) => {
          if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ msg: 'Server error' });
          }
          
          if (results.length === 0) {
            return res.status(400).json({ msg: 'Invalid or expired OTP' });
          }
          
          // OTP is valid, mark as verified
          res.status(200).json({ 
            msg: 'Email verified successfully.',
            verified: true
          });
        }
      );
    } catch (error) {
      console.error('Unexpected error in verify-otp:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // Modified registration endpoint
router.post('/admin/register', async (req, res) => {
  try {
    const { name, email, phone_no, colg_id, password, email_verified } = req.body;
    
    if (!name || !email || !colg_id || !password) {
      return res.status(400).json({ error: 'Name, email, college ID, and password are required' });
    }
    
    // Check if email and colg_id exist in programs table
    db.query(
      'SELECT * FROM programs WHERE email = ? AND colg_id = ?',
      [email.toLowerCase(), colg_id],
      async (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          return res.status(400).json({ 
            error: 'Email and college ID combination not found in programs database' 
          });
        }
        
        const program = results[0];
        
        // Get university logo from programs table
        let imageBuf = null;
        let imageMime = 'image/jpeg'; // Default MIME type
        
        try {
          if (program.university_logo) {
            imageBuf = program.university_logo;
            // Since there's no logo_mime column in programs table, we use default
            console.log('Using university logo from programs table for admin profile');
          } else {
            console.log('No university logo found in programs table - proceeding without logo');
          }
        } catch (logoError) {
          console.error('Error processing university logo:', logoError);
          // Continue without logo if there's an error
        }
        
        // Check if admin already exists and is verified
        db.query(
          'SELECT * FROM admin WHERE email = ? AND is_verified = 1',
          [email.toLowerCase()],
          async (err2, adminResults) => {
            if (err2) {
              console.error('Database error:', err2);
              return res.status(500).json({ error: 'Server error' });
            }
            
            if (adminResults.length > 0) {
              return res.status(400).json({ error: 'Admin with this email already exists and is verified' });
            }
            
            // Hash password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            
            // Check if admin record exists but not verified
            db.query(
              'SELECT * FROM admin WHERE email = ?',
              [email.toLowerCase()],
              async (err3, existingAdmin) => {
                if (err3) {
                  console.error('Database error:', err3);
                  return res.status(500).json({ error: 'Server error' });
                }
                
                if (existingAdmin.length > 0) {
                  // Update existing admin record with university logo
                  db.query(
                    `UPDATE admin SET 
                    name = ?, 
                    phone_no = ?, 
                    colg_id = ?, 
                    password = ?, 
                    profile_photo = ?, 
                    photo_mime = ?, 
                    is_verified = ? 
                    WHERE email = ?`,
                    [
                      name, 
                      phone_no || null, 
                      colg_id, 
                      hashedPassword, 
                      imageBuf, 
                      imageMime, 
                      email_verified ? 1 : 0,
                      email.toLowerCase()
                    ],
                    async (err4) => {
                      if (err4) {
                        console.error('Error updating admin record:', err4);
                        return res.status(500).json({ error: 'Server error' });
                      }
                      
                      // If email is already verified, no need to send OTP
                      if (email_verified) {
                        res.status(200).json({ 
                          msg: 'Registration successful. You can now login.',
                          requiresVerification: false
                        });
                      } else {
                        // Generate OTP
                        const otp = generateOTP();
                        const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
                        
                        // Update admin record with OTP
                        db.query(
                          'UPDATE admin SET otp = ?, otp_expires = ? WHERE id = ?',
                          [otp, otpExpires, existingAdmin[0].id],
                          async (err5) => {
                            if (err5) {
                              console.error('Error updating OTP:', err5);
                              return res.status(500).json({ error: 'Server error' });
                            }
                            
                            // Send OTP email
                            const emailSent = await sendAdminOTPEmail(email, otp);
                            
                            if (emailSent) {
                              res.status(200).json({ 
                                msg: 'Registration updated. Please check your email for verification code.',
                                emailSent: true,
                                requiresVerification: true
                              });
                            } else {
                              res.status(500).json({ 
                                error: 'Failed to send verification email. Please try again.',
                                emailSent: false
                              });
                            }
                          }
                        );
                      }
                    }
                  );
                } else {
                  // Create new admin record with university logo
                  db.query(
                    `INSERT INTO admin 
                    (name, email, phone_no, colg_id, password, profile_photo, photo_mime, is_verified) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                      name, 
                      email.toLowerCase(), 
                      phone_no || null, 
                      colg_id, 
                      hashedPassword, 
                      imageBuf, 
                      imageMime, 
                      email_verified ? 1 : 0
                    ],
                    async (insertError, result) => {
                      if (insertError) {
                        console.error('Error creating admin:', insertError);
                        return res.status(500).json({ error: 'Server error' });
                      }
                      
                      // Get the newly created admin ID
                      const newAdminId = result.insertId;
                      
                      // If email is already verified, no need to send OTP
                      if (email_verified) {
                        res.status(200).json({ 
                          msg: 'Registration successful. You can now login.',
                          requiresVerification: false
                        });
                      } else {
                        // Generate OTP
                        const otp = generateOTP();
                        const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
                        
                        // Update admin record with OTP
                        db.query(
                          'UPDATE admin SET otp = ?, otp_expires = ? WHERE id = ?',
                          [otp, otpExpires, newAdminId],
                          async (err6) => {
                            if (err6) {
                              console.error('Error updating OTP:', err6);
                              return res.status(500).json({ error: 'Server error' });
                            }
                            
                            // Send OTP email
                            const emailSent = await sendAdminOTPEmail(email, otp);
                            
                            if (emailSent) {
                              res.status(200).json({ 
                                msg: 'Registration initiated. Please check your email for verification code.',
                                emailSent: true,
                                requiresVerification: true
                              });
                            } else {
                              res.status(500).json({ 
                                error: 'Failed to send verification email. Please try again.',
                                emailSent: false
                              });
                            }
                          }
                        );
                      }
                    }
                  );
                }
              }
            );
          }
        );
      }
    );
  } catch (error) {
    console.error('Unexpected error in admin registration:', error);
    res.status(500).json({ error: 'Server error' });
  }
});
  
  // Verify OTP route
  router.post('/verify-otp', (req, res) => {
    try {
      const { email, otp } = req.body;
      
      console.log('OTP verification attempt:', { email, otp });
      
      if (!email || !otp) {
        return res.status(400).json({ msg: 'Email and OTP are required' });
      }
      
      // Find student by email
      db.query('SELECT * FROM students WHERE email = ?', [email], (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        if (results.length === 0) return res.status(404).json({ msg: 'User not found' });
        
        const student = results[0];
        console.log('Student found:', { 
          id: student.id, 
          email: student.email, 
          storedOTP: student.otp, 
          otpExpires: student.otp_expires,
          isVerified: student.is_verified,
          referralId: student.referral_id
        });
        
        // Check if OTP matches and is not expired
        if (student.otp !== otp) {
          console.log('OTP mismatch: provided', otp, 'stored', student.otp);
          return res.status(400).json({ msg: 'Invalid OTP' });
        }
        
        if (new Date() > new Date(student.otp_expires)) {
          console.log('OTP expired');
          return res.status(400).json({ msg: 'OTP expired' });
        }
        
        // Update student to verified and clear OTP
        db.query(
          'UPDATE students SET is_verified = 1, otp = NULL, otp_expires = NULL WHERE id = ?',
          [student.id],
          (err) => {
            if (err) {
              console.error('Database error during update:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            console.log('Student verified successfully');
            res.status(200).json({ 
              msg: 'Email verified successfully. You can now login.',
              verified: true
            });
          }
        );
      });
    } catch (error) {
      console.error('Unexpected error in OTP verification:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });
  
  // Resend OTP route
  router.post('/resend-otp', (req, res) => {
    try {
      const { email } = req.body;
      
      console.log('Resend OTP attempt:', { email });
      
      if (!email) {
        return res.status(400).json({ msg: 'Email is required' });
      }
      
      // Find student by email
      db.query('SELECT * FROM students WHERE email = ?', [email], async (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        if (results.length === 0) return res.status(404).json({ msg: 'User not found' });
        
        const student = results[0];
        console.log('Student found for resend:', { 
          id: student.id, 
          email: student.email, 
          isVerified: student.is_verified,
          referralId: student.referral_id
        });
        
        // Check if already verified
        if (student.is_verified) {
          return res.status(400).json({ msg: 'Email already verified' });
        }
        
        // Generate new OTP
        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
        
        console.log('New OTP generated:', otp);
        
        // Update student with new OTP
        db.query(
          'UPDATE students SET otp = ?, otp_expires = ? WHERE id = ?',
          [otp, otpExpires, student.id],
          async (err) => {
            if (err) {
              console.error('Database error during OTP update:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            console.log('OTP updated in database');
            
            // Verify the OTP was stored by retrieving it
            db.query('SELECT otp, otp_expires FROM students WHERE id = ?', [student.id], (err, rows) => {
              if (err) {
                console.error('Error verifying OTP storage after update:', err);
              } else {
                console.log('Updated OTP data:', rows[0]);
              }
            });
            
            // Send OTP email
            const emailSent = await sendOTPEmail(email, otp);
            
            if (emailSent) {
              res.status(200).json({ 
                msg: 'OTP resent successfully. Please check your email.',
                emailSent: true
              });
            } else {
              res.status(500).json({ 
                msg: 'Failed to send verification email. Please try again.',
                emailSent: false,
                otp: otp // Only for development/testing - remove in production
              });
            }
          }
        );
      });
    } catch (error) {
      console.error('Unexpected error in OTP resend:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });
  
  // LOGIN ROUTE - CRITICAL FIX FOR NETFLIX-LIKE SINGLE SESSION
  router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: 'Email and password are required' });
    
    try {
      // Find user by email
      db.query('SELECT * FROM students WHERE email = ?', [email], async (err, rows) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (rows.length === 0) {
          return res.status(400).json({ msg: 'Invalid credentials' });
        }
        
        const user = rows[0];
        
        // Check if user is verified
        if (!user.is_verified) {
          return res.status(401).json({ 
            msg: 'Please verify your email before logging in',
            verified: false
          });
        }
        
        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return res.status(400).json({ msg: 'Invalid credentials' });
        }
        
        // Generate a unique session token
        const sessionToken = crypto.randomBytes(32).toString('hex');
        console.log(`Generated new session token for user ${user.id}: ${sessionToken}`);
        
        // CRITICAL: Update the user's session token in the database
        db.query(
          'UPDATE students SET session_token = ? WHERE id = ?',
          [sessionToken, user.id],
          (err, result) => {
            if (err) {
              console.error('Error updating session token:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            console.log(`Session token updated for user ${user.id}. Affected rows: ${result.affectedRows}`);
            
            // Verify the update
            db.query(
              'SELECT session_token FROM students WHERE id = ?',
              [user.id],
              (verifyErr, verifyResults) => {
                if (verifyErr) {
                  console.error('Error verifying session token:', verifyErr);
                  return res.status(500).json({ msg: 'Server error' });
                }
                
                if (verifyResults.length === 0 || verifyResults[0].session_token !== sessionToken) {
                  console.error('Session token was not properly updated');
                  return res.status(500).json({ msg: 'Server error' });
                }
                
                console.log('Session token verified in database');
                
                // Generate JWT with session token
                const token = jwt.sign({ 
                  id: user.id, 
                  email: user.email,
                  sessionToken: sessionToken
                }, process.env.JWT_SECRET, { expiresIn: '12h' });
                
                console.log(`JWT generated for user ${user.id}`);
                
                // Return success response
                res.json({ 
                  msg: 'Login successful', 
                  token,
                  user: {
                    id: user.id,
                    email: user.email,
                    colg_id: user.colg_id,
                    referral_id: user.referral_id
                  },
                  verified: true
                });
              }
            );
          }
        );
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });
  
  // AUTHENTICATION MIDDLEWARE - CRITICAL FIX
  const requireAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      console.log('No token provided');
      return res.status(401).json({ 
        error: 'Unauthorized - No token provided',
        code: 'NO_TOKEN'
      });
    }
    
    try {
      // Verify JWT
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log(`JWT verified for user ${decoded.id}`);
      
      // Check if session token exists in JWT
      if (!decoded.sessionToken) {
        console.log('No session token in JWT');
        return res.status(401).json({ 
          error: 'Unauthorized - Invalid token format',
          code: 'INVALID_TOKEN_FORMAT'
        });
      }
      
      // Verify session token matches the one in database
      db.query(
        'SELECT session_token FROM students WHERE id = ?',
        [decoded.id],
        (err, results) => {
          if (err) {
            console.error('Database error checking session:', err);
            return res.status(500).json({ error: 'Server error' });
          }
          
          if (results.length === 0) {
            console.log(`User ${decoded.id} not found`);
            return res.status(401).json({ 
              error: 'Unauthorized - User not found',
              code: 'USER_NOT_FOUND'
            });
          }
          
          const user = results[0];
          
          // CRITICAL CHECK: Compare session tokens
          if (!user.session_token || user.session_token !== decoded.sessionToken) {
            console.log(`Session token mismatch for user ${decoded.id}:`);
            console.log(`  Expected: ${user.session_token}`);
            console.log(`  Received: ${decoded.sessionToken}`);
            
            return res.status(401).json({ 
              error: 'Session expired or logged in from another device',
              code: 'SESSION_EXPIRED'
            });
          }
          
          console.log(`Session token verified for user ${decoded.id}`);
          
          // Add user info to request
          req.user = { id: decoded.id, email: decoded.email };
          next();
        }
      );
    } catch (error) {
      console.error('JWT verification error:', error);
      return res.status(401).json({ 
        error: 'Unauthorized - Invalid token',
        code: 'INVALID_TOKEN'
      });
    }
  };
  
  // LOGOUT ROUTE
  router.post('/logout', requireAuth, (req, res) => {
    const userId = req.user.id;
    
    // Clear session token in database
    db.query(
      'UPDATE students SET session_token = NULL WHERE id = ?',
      [userId],
      (err) => {
        if (err) {
          console.error('Error clearing session token:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        console.log(`Session token cleared for user ${userId}`);
        res.json({ msg: 'Logout successful' });
      }
    );
  });
  
  // CHECK SESSION ROUTE
  router.get('/check-session', requireAuth, (req, res) => {
    res.json({ 
      valid: true,
      user: {
        id: req.user.id,
        email: req.user.email
      }
    });
  });
  
  // DEBUG ROUTE TO CHECK SESSION TOKEN
  router.get('/debug/session/:userId', (req, res) => {
    const userId = req.params.userId;
    
    db.query('SELECT id, email, session_token FROM students WHERE id = ?', [userId], (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const user = results[0];
      res.json({
        id: user.id,
        email: user.email,
        sessionToken: user.session_token,
        hasSessionToken: !!user.session_token
      });
    });
  });
  
  // Forgot password route
  router.post('/forgot-password', (req, res) => {
    try {
      const { email } = req.body;
      
      console.log('Forgot password request for:', email);
      
      if (!email) {
        return res.status(400).json({ msg: 'Email is required' });
      }
      
      // First, check if email exists in students table
      db.query('SELECT * FROM students WHERE email = ?', [email], async (err, studentResults) => {
        if (err) {
          console.error('Database error checking student:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        // Only proceed if email exists in the database
        if (studentResults.length > 0) {
          // Generate OTP
          const otp = generateOTP();
          const resetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
          
          console.log('Generated reset OTP for registered email:', otp);
          console.log('Reset expires at:', resetExpires);
          
          // First, delete any existing token for this email
          db.query('DELETE FROM password_resets WHERE email = ?', [email], (err) => {
            if (err) {
              console.error('Error deleting existing reset token:', err);
              // Continue even if delete fails
            }
            
            // Insert new reset token only for registered emails
            db.query(
              'INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)',
              [email, otp, resetExpires],
              async (err, result) => {
                if (err) {
                  console.error('Database error during token insertion:', err);
                  return res.status(500).json({ msg: 'Server error' });
                }
                
                console.log('Reset token stored with ID:', result.insertId);
                
                // Verify the token was stored
                db.query('SELECT * FROM password_resets WHERE id = ?', [result.insertId], (err, rows) => {
                  if (err) {
                    console.error('Error verifying token storage:', err);
                  } else {
                    console.log('Stored token data:', rows[0]);
                  }
                });
                
                // Send reset email only for registered emails
                const emailSent = await sendPasswordResetEmail(email, otp);
                
                if (emailSent) {
                  console.log('Reset email sent to registered email:', email);
                  return res.status(200).json({ 
                    msg: 'Reset code sent to your email',
                    emailSent: true
                  });
                } else {
                  return res.status(500).json({ 
                    msg: 'Failed to send reset email. Please try again.'
                  });
                }
              }
            );
          });
        } else {
          // Email doesn't exist in database - return error
          console.log('Forgot password attempt with unregistered email:', email);
          return res.status(404).json({ 
            msg: 'Email is not registered',
            emailSent: false
          });
        }
      });
    } catch (error) {
      console.error('Unexpected error in forgot password:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });
  
  // Reset password route
  router.post('/reset-password', async (req, res) => {
    try {
      const { email, otp, password } = req.body;
      
      console.log('Reset password request for:', email);
      console.log('Provided OTP:', otp);
      
      if (!email || !otp || !password) {
        return res.status(400).json({ msg: 'Email, OTP, and password are required' });
      }
      
      // Check if reset token exists and is valid
      db.query(
        'SELECT * FROM password_resets WHERE email = ? AND token = ? AND expires_at > NOW()',
        [email, otp],
        async (err, results) => {
          if (err) {
            console.error('Database error checking reset token:', err);
            return res.status(500).json({ msg: 'Server error' });
          }
          
          if (results.length === 0) {
            console.log('Invalid or expired reset token');
            return res.status(400).json({ msg: 'Invalid or expired reset code' });
          }
          
          console.log('Valid reset token found:', results[0]);
          
          // Check if student exists
          db.query('SELECT * FROM students WHERE email = ?', [email], async (err, studentResults) => {
            if (err) {
              console.error('Database error checking student:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            if (studentResults.length === 0) {
              console.log('Student not found for email:', email);
              return res.status(404).json({ msg: 'User not found' });
            }
            
            const student = studentResults[0];
            console.log('Student found:', { id: student.id, email: student.email });
            
            // Hash new password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            
            console.log('New password hashed');
            
            // Update password and clear session token
            db.query(
              'UPDATE students SET password = ?, session_token = NULL WHERE id = ?',
              [hashedPassword, student.id],
              (err) => {
                if (err) {
                  console.error('Database error updating password:', err);
                  return res.status(500).json({ msg: 'Server error' });
                }
                
                console.log('Password updated for student:', student.id);
                
                // Delete the reset token
                db.query(
                  'DELETE FROM password_resets WHERE email = ?',
                  [email],
                  (err) => {
                    if (err) {
                      console.error('Error deleting reset token:', err);
                      // Continue even if delete fails
                    }
                    
                    console.log('Reset token deleted for email:', email);
                    res.status(200).json({ 
                      msg: 'Password reset successfully. You can now login with your new password.'
                    });
                  }
                );
              }
            );
          });
        }
      );
    } catch (error) {
      console.error('Unexpected error in reset password:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });
  
  // Debug route to check password_resets table
  router.get('/debug/password-resets', (req, res) => {
    db.query('SELECT * FROM password_resets', (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(results);
    });
  });
  
  // Ensure superadmin table exists
  db.query(`
    CREATE TABLE IF NOT EXISTS superadmin (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      username VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      profile_image LONGBLOB NULL,
      image_mime VARCHAR(100) DEFAULT 'image/jpeg',
      session_token VARCHAR(100) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `, (err) => {
    if (err) console.error('Failed to ensure superadmin table:', err);
  });
  
  // Superadmin: Register (multipart/form-data)
  router.post('/superadmin/register', async (req, res) => {
    try {
      const { username, email, password } = req.body;
      if (!username || !email || !password) {
        return res.status(400).json({ msg: 'username, email, password are required' });
      }
      // Check existing
      db.query('SELECT id FROM superadmin WHERE email = ?', [email], async (err, rows) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        if (rows.length > 0) return res.status(400).json({ msg: 'Email already registered' });
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);
        // file upload via express-fileupload
        const file = req.files?.profile;
        const imageBuf = file ? file.data : null;
        const imageMime = file ? (file.mimetype || 'image/jpeg') : null;
        db.query(
          'INSERT INTO superadmin (username, email, password, profile_image, image_mime) VALUES (?, ?, ?, ?, ?)',
          [username, email, hashed, imageBuf, imageMime],
          (err2, result) => {
            if (err2) return res.status(500).json({ msg: 'Server error' });
            return res.status(201).json({ msg: 'Superadmin registered successfully' });
          }
        );
      });
    } catch (e) {
      return res.status(500).json({ msg: 'Server error' });
    }
  });
  
  // Superadmin: Login
  router.post('/superadmin/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: 'Email and password are required' });
    
    db.query('SELECT * FROM superadmin WHERE email = ?', [email], async (err, rows) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (rows.length === 0) return res.status(400).json({ msg: 'Invalid credentials' });
      
      const admin = rows[0];
      const ok = await bcrypt.compare(password, admin.password);
      if (!ok) return res.status(400).json({ msg: 'Invalid credentials' });
      
      // Generate a unique session token
      const sessionToken = crypto.randomBytes(32).toString('hex');
      
      // Update the admin's session token in the database
      db.query(
        'UPDATE superadmin SET session_token = ? WHERE id = ?',
        [sessionToken, admin.id],
        (err) => {
          if (err) return res.status(500).json({ msg: 'Server error' });
          
          // Generate JWT with session token
          const token = jwt.sign({ 
            adminId: admin.id, 
            role: 'superadmin',
            sessionToken: sessionToken
          }, process.env.JWT_SECRET, { expiresIn: '12h' });
          
          res.json({
            msg: 'Login successful',
            token,
            admin: {
              id: admin.id,
              username: admin.username,
              email: admin.email,
              image_url: `/api/auth/superadmin/photo/${admin.id}`,
            }
          });
        }
      );
    });
  });
  
  // Auth middleware for superadmin
  const authAdmin = (req, res, next) => {
    const hdr = req.headers.authorization || '';
    const parts = hdr.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ msg: 'Unauthorized' });
    
    try {
      const payload = jwt.verify(parts[1], process.env.JWT_SECRET);
      
      // Verify session token matches the one in database
      db.query(
        'SELECT session_token FROM superadmin WHERE id = ?',
        [payload.adminId],
        (err, rows) => {
          if (err) return res.status(500).json({ msg: 'Server error' });
          if (rows.length === 0) return res.status(401).json({ msg: 'Admin not found' });
          
          const admin = rows[0];
          if (admin.session_token !== payload.sessionToken) {
            return res.status(401).json({ 
              msg: 'Session expired or logged in from another device' 
            });
          }
          
          req.adminId = payload.adminId;
          next();
        }
      );
    } catch (e) {
      return res.status(401).json({ msg: 'Invalid token' });
    }
  };

  // Superadmin: Logout
  router.post('/superadmin/logout', authAdmin, (req, res) => {
    const adminId = req.adminId;
    
    // Clear session token in database
    db.query(
      'UPDATE superadmin SET session_token = NULL WHERE id = ?',
      [adminId],
      (err) => {
        if (err) return res.status(500).json({ msg: 'Server error' });
        res.json({ msg: 'Logout successful' });
      }
    );
  });

  // Add this endpoint to your auth router for superadmin password changes
  router.post('/superadmin/change-password', authAdmin, async (req, res) => {
    try {
      const { oldPassword, newPassword } = req.body;
      const adminId = req.adminId;
      
      if (!oldPassword || !newPassword) {
        return res.status(400).json({ msg: 'Current password and new password are required' });
      }
      
      if (newPassword.length < 6) {
        return res.status(400).json({ msg: 'New password must be at least 6 characters' });
      }
      
      // Get current admin data
      db.query('SELECT password FROM superadmin WHERE id = ?', [adminId], async (err, rows) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (rows.length === 0) {
          return res.status(404).json({ msg: 'Admin not found' });
        }
        
        const admin = rows[0];
        
        // Verify current password
        const isMatch = await bcrypt.compare(oldPassword, admin.password);
        if (!isMatch) {
          return res.status(400).json({ msg: 'Current password is incorrect' });
        }
        
        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        
        // Update password and clear session token
        db.query(
          'UPDATE superadmin SET password = ?, session_token = NULL WHERE id = ?',
          [hashedPassword, adminId],
          (err) => {
            if (err) {
              console.error('Error updating password:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            res.json({ msg: 'Password updated successfully. All sessions have been invalidated.' });
          }
        );
      });
    } catch (error) {
      console.error('Unexpected error in password change:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // Check session endpoint
  router.get('/superadmin/check-session', authAdmin, (req, res) => {
    res.json({ 
      valid: true,
      admin: {
        id: req.adminId,
        username: req.adminUsername // You can add more fields if needed
      }
    });
  });
  
  // Get current superadmin profile (no image blob)
  router.get('/superadmin/me', authAdmin, (req, res) => {
    db.query('SELECT id, username, email FROM superadmin WHERE id = ?', [req.adminId], (err, rows) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (rows.length === 0) return res.status(404).json({ msg: 'Not found' });
      const admin = rows[0];
      res.json({ id: admin.id, username: admin.username, email: admin.email, image_url: `/api/auth/superadmin/photo/${admin.id}` });
    });
  });
  
  // Serve superadmin photo by id (public for simplicity)
  router.get('/superadmin/photo/:id', (req, res) => {
    const id = req.params.id;
    db.query('SELECT profile_image, image_mime, updated_at FROM superadmin WHERE id = ?', [id], (err, rows) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (rows.length === 0 || !rows[0].profile_image) {
        return res.status(404).json({ msg: 'No image' });
      }
      res.setHeader('Content-Type', rows[0].image_mime || 'image/jpeg');
      // Cache control: let browser cache but allow quick refresh by query param
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Last-Modified', new Date(rows[0].updated_at).toUTCString());
      return res.send(rows[0].profile_image);
    });
  });
  
  // Update current superadmin photo
  router.put('/superadmin/photo', authAdmin, (req, res) => {
    const file = req.files?.profile;
    if (!file) return res.status(400).json({ msg: 'No file uploaded' });
    const buf = file.data;
    const mime = file.mimetype || 'image/jpeg';
    db.query('UPDATE superadmin SET profile_image = ?, image_mime = ? WHERE id = ?', [buf, mime, req.adminId], (err) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      // Send a cache-busting token based on current time
      res.json({ msg: 'Profile image updated', image_url: `/api/auth/superadmin/photo/${req.adminId}` , t: Date.now() });
    });
  });
  
  // Delete current superadmin photo
  router.delete('/superadmin/photo', authAdmin, (req, res) => {
    db.query('UPDATE superadmin SET profile_image = NULL WHERE id = ?', [req.adminId], (err) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      res.json({ msg: 'Profile image removed', removed: true });
    });
  });

  // Check if email exists endpoint
  router.post('/admin/check-email', (req, res) => {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    // Check if email already exists in admin table
    db.query('SELECT id FROM admin WHERE email = ?', [email.toLowerCase()], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      // Return whether email exists
      res.json({ exists: results.length > 0 });
    });
  });

  // Send email OTP endpoint
  router.post('/admin/send-email-otp', async (req, res) => {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    try {
      // Generate OTP
      const otp = generateOTP();
      const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
      
      // Store OTP in temporary table or session
      // For simplicity, we'll use a temporary table approach
      db.query(
        `INSERT INTO email_verification_otps (email, otp, expires_at) 
         VALUES (?, ?, ?) 
         ON DUPLICATE KEY UPDATE otp = ?, expires_at = ?`,
        [email.toLowerCase(), otp, otpExpires, otp, otpExpires],
        async (err) => {
          if (err) {
            console.error('Error storing OTP:', err);
            return res.status(500).json({ error: 'Failed to generate OTP' });
          }
          
          // Send OTP email
          const emailSent = await sendAdminOTPEmail(email, otp);
          
          if (emailSent) {
            res.json({ msg: 'OTP sent successfully' });
          } else {
            res.status(500).json({ error: 'Failed to send OTP email' });
          }
        }
      );
    } catch (error) {
      console.error('Error in send-email-otp:', error);
      res.status(500).json({ error: 'Server error' });
    }
  });

  // Verify email OTP endpoint
  router.post('/admin/verify-email-otp', (req, res) => {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required' });
    }
    
    // Check if OTP exists and is valid
    db.query(
      'SELECT * FROM email_verification_otps WHERE email = ? AND otp = ? AND expires_at > NOW()',
      [email.toLowerCase(), otp],
      (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          return res.status(400).json({ error: 'Invalid or expired OTP' });
        }
        
        // Delete the OTP record after successful verification
        db.query(
          'DELETE FROM email_verification_otps WHERE email = ?',
          [email.toLowerCase()],
          (err) => {
            if (err) {
              console.error('Error deleting OTP record:', err);
              // Continue even if delete fails
            }
            
            res.json({ msg: 'Email verified successfully' });
          }
        );
      }
    );
  });

  // Create the email_verification_otps table if it doesn't exist
  db.query(`
    CREATE TABLE IF NOT EXISTS email_verification_otps (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      otp VARCHAR(6) NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY (email)
    )
  `, (err) => {
    if (err) console.error('Failed to create email_verification_otps table:', err);
  });

  // Update the admin registration endpoint to handle email_verified flag
router.post('/admin/register', async (req, res) => {
    try {
      const { name, email, phone_no, colg_id, password, email_verified } = req.body;
      
      if (!name || !email || !colg_id || !password) {
        return res.status(400).json({ error: 'Name, email, college ID, and password are required' });
      }
      
      // Check if email and colg_id exist in programs table and get university logo
      db.query(
        'SELECT * FROM programs WHERE email = ? AND colg_id = ?',
        [email.toLowerCase(), colg_id],
        async (err, results) => {
          if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Server error' });
          }
          
          if (results.length === 0) {
            return res.status(400).json({ 
              error: 'Email and college ID combination not found in programs database' 
            });
          }
          
          const program = results[0];
          
          // Get university logo from programs table
          let imageBuf = null;
          let imageMime = null;
          
          if (program.university_logo) {
            imageBuf = program.university_logo;
            imageMime = program.logo_mime || 'image/jpeg';
            console.log('Using university logo from programs table for admin profile');
          } else {
            console.log('No university logo found in programs table');
          }
          
          // Check if admin already exists and is verified
          db.query(
            'SELECT * FROM admin WHERE email = ? AND is_verified = 1',
            [email.toLowerCase()],
            async (err2, adminResults) => {
              if (err2) {
                console.error('Database error:', err2);
                return res.status(500).json({ error: 'Server error' });
              }
              
              if (adminResults.length > 0) {
                return res.status(400).json({ error: 'Admin with this email already exists and is verified' });
              }
              
              // Hash password
              const salt = await bcrypt.genSalt(10);
              const hashedPassword = await bcrypt.hash(password, salt);
              
              // Check if admin record exists but not verified
              db.query(
                'SELECT * FROM admin WHERE email = ?',
                [email.toLowerCase()],
                async (err3, existingAdmin) => {
                  if (err3) {
                    console.error('Database error:', err3);
                    return res.status(500).json({ error: 'Server error' });
                  }
                  
                  if (existingAdmin.length > 0) {
                    // Update existing admin record with university logo
                    db.query(
                      `UPDATE admin SET 
                      name = ?, 
                      phone_no = ?, 
                      colg_id = ?, 
                      password = ?, 
                      profile_photo = ?, 
                      photo_mime = ?, 
                      is_verified = ? 
                      WHERE email = ?`,
                      [
                        name, 
                        phone_no || null, 
                        colg_id, 
                        hashedPassword, 
                        imageBuf, 
                        imageMime, 
                        email_verified ? 1 : 0,
                        email.toLowerCase()
                      ],
                      async (err4) => {
                        if (err4) {
                          console.error('Error updating admin record:', err4);
                          return res.status(500).json({ error: 'Server error' });
                        }
                        
                        // If email is already verified, no need to send OTP
                        if (email_verified) {
                          res.status(200).json({ 
                            msg: 'Registration successful. You can now login.',
                            requiresVerification: false
                          });
                        } else {
                          // Generate OTP
                          const otp = generateOTP();
                          const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
                          
                          // Update admin record with OTP
                          db.query(
                            'UPDATE admin SET otp = ?, otp_expires = ? WHERE id = ?',
                            [otp, otpExpires, existingAdmin[0].id],
                            async (err5) => {
                              if (err5) {
                                console.error('Error updating OTP:', err5);
                                return res.status(500).json({ error: 'Server error' });
                              }
                              
                              // Send OTP email
                              const emailSent = await sendAdminOTPEmail(email, otp);
                              
                              if (emailSent) {
                                res.status(200).json({ 
                                  msg: 'Registration updated. Please check your email for verification code.',
                                  emailSent: true,
                                  requiresVerification: true
                                });
                              } else {
                                res.status(500).json({ 
                                  error: 'Failed to send verification email. Please try again.',
                                  emailSent: false
                                });
                              }
                            }
                          );
                        }
                      }
                    );
                  } else {
                    // Create new admin record with university logo
                    db.query(
                      `INSERT INTO admin 
                      (name, email, phone_no, colg_id, password, profile_photo, photo_mime, is_verified) 
                      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                      [
                        name, 
                        email.toLowerCase(), 
                        phone_no || null, 
                        colg_id, 
                        hashedPassword, 
                        imageBuf, 
                        imageMime, 
                        email_verified ? 1 : 0
                      ],
                      async (insertError, result) => {  // Fixed: Properly named parameters
                        if (insertError) {
                          console.error('Error creating admin:', insertError);
                          return res.status(500).json({ error: 'Server error' });
                        }
                        
                        // Get the newly created admin ID
                        const newAdminId = result.insertId;  // Fixed: Use result instead of error
                        
                        // If email is already verified, no need to send OTP
                        if (email_verified) {
                          res.status(200).json({ 
                            msg: 'Registration successful. You can now login.',
                            requiresVerification: false
                          });
                        } else {
                          // Generate OTP
                          const otp = generateOTP();
                          const otpExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
                          
                          // Update admin record with OTP
                          db.query(
                            'UPDATE admin SET otp = ?, otp_expires = ? WHERE id = ?',
                            [otp, otpExpires, newAdminId],
                            async (err6) => {
                              if (err6) {
                                console.error('Error updating OTP:', err6);
                                return res.status(500).json({ error: 'Server error' });
                              }
                              
                              // Send OTP email
                              const emailSent = await sendAdminOTPEmail(email, otp);
                              
                              if (emailSent) {
                                res.status(200).json({ 
                                  msg: 'Registration initiated. Please check your email for verification code.',
                                  emailSent: true,
                                  requiresVerification: true
                                });
                              } else {
                                res.status(500).json({ 
                                  error: 'Failed to send verification email. Please try again.',
                                  emailSent: false
                                });
                              }
                            }
                          );
                        }
                      }
                    );
                  }
                }
              );
            }
          );
        }
      );
    } catch (error) {
      console.error('Unexpected error in admin registration:', error);
      res.status(500).json({ error: 'Server error' });
    }
  });
    
  // Update the admin login endpoint to check verification status
  router.post('/admin/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    // Case-sensitive email query
    db.query('SELECT * FROM admin WHERE email = ?', [email], async (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      if (rows.length === 0) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const admin = rows[0];

      // Check if admin is verified
      if (!admin.is_verified) {
        return res.status(401).json({
          error: 'Please verify your email before logging in',
          verified: false
        });
      }

      // Compare password
      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      // Check if session exists
      if (!req.session) {
        return res.status(500).json({ error: 'Session not available' });
      }

      // Create a new session
      req.session.regenerate((err) => {
        if (err) {
          console.error('Session regeneration error:', err);
          return res.status(500).json({ error: 'Server error' });
        }

        // Set session data
        req.session.adminId = admin.id;
        req.session.role = 'admin';

        // Update admin record with session ID
        db.query('UPDATE admin SET session_id = ? WHERE id = ?', [req.sessionID, admin.id], (err) => {
          if (err) {
            console.error('Error updating session ID:', err);
            return res.status(500).json({ error: 'Server error' });
          }

          // Save session
          req.session.save((err) => {
            if (err) {
              console.error('Session save error:', err);
              return res.status(500).json({ error: 'Server error' });
            }

            res.json({
              msg: 'Login successful',
              admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                phone_no: admin.phone_no,
                colg_id: admin.colg_id,
                image_url: `/api/auth/admin/photo/${admin.id}`
              }
            });
          });
        });
      });
    });
  });
    
  // Admin: Logout - Fixed
  router.post('/admin/logout', (req, res) => {
    // Check if session exists
    if (!req.session) {
      return res.status(400).json({ error: 'No active session' });
    }
    
    const adminId = req.session.adminId;
    
    // Destroy session
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destroy error:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      // Clear session ID from database
      db.query('UPDATE admin SET session_id = NULL WHERE id = ?', [adminId], (err) => {
        if (err) {
          console.error('Error clearing session ID:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        res.json({ msg: 'Logout successful' });
      });
    });
  });
    
  // Serve admin photo by id - now protected
  router.get('/admin/photo/:id', requireAdminAuth, (req, res) => {
    const requestedId = parseInt(req.params.id);
    const adminId = req.session.adminId;
    
    // Ensure admin can only access their own photo
    if (requestedId !== adminId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    db.query('SELECT profile_photo, photo_mime, updated_at FROM admin WHERE id = ?', [adminId], (err, rows) => {
      if (err) return res.status(500).json({ error: 'Server error' });
      if (rows.length === 0 || !rows[0].profile_photo) {
        return res.status(404).json({ error: 'No image' });
      }
      res.setHeader('Content-Type', rows[0].photo_mime || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Last-Modified', new Date(rows[0].updated_at).toUTCString());
      return res.send(rows[0].profile_photo);
    });
  });
    
  // Get admin by ID - now protected
  router.get('/admin/:id', requireAdminAuth, (req, res) => {
    const requestedId = parseInt(req.params.id);
    const adminId = req.session.adminId;
    
    // Ensure admin can only access their own profile
    if (requestedId !== adminId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    db.query('SELECT id, name, email, phone_no, colg_id FROM admin WHERE id = ?', [adminId], (err, results) => {
      if (err) {
        console.error('Error fetching admin details:', err);
        return res.status(500).json({ error: 'Server error' });
      }
      
      if (results.length === 0) {
        console.log('Admin not found for ID:', adminId);
        return res.status(404).json({ error: 'Admin not found' });
      }
      
      const admin = results[0];
      console.log('Admin details found:', admin);
      res.json({
        ...admin,
        image_url: `/api/auth/admin/photo/${admin.id}`
      });
    });
  });
    
  // Update admin photo - now protected
// Update admin photo - enhanced version
router.put('/admin/photo', requireAdminAuth, (req, res) => {
  // Try to get adminId from session first
  let adminId = req.session.adminId;
  
  // If not in session, try to get from request body
  if (!adminId && req.body.adminId) {
    adminId = req.body.adminId;
  }
  
  // If not in session or body, try to get from URL params
  if (!adminId && req.params.id) {
    adminId = req.params.id;
  }
  
  if (!adminId) {
    return res.status(400).json({ error: 'Admin ID not found' });
  }
  
  const file = req.files?.profile_photo;
  
  if (!file) return res.status(400).json({ error: 'No file uploaded' });
  
  const buf = file.data;
  const mime = file.mimetype || 'image/jpeg';
  
  db.query('UPDATE admin SET profile_photo = ?, photo_mime = ? WHERE id = ?', [buf, mime, adminId], (err) => {
    if (err) return res.status(500).json({ error: 'Server error' });
    
    // Send a cache-busting token based on current time
    res.json({ 
      msg: 'Profile image updated', 
      image_url: `/api/auth/admin/photo/${adminId}`,
      t: Date.now() 
    });
  });
});

// Also add a route that accepts adminId in the URL
router.put('/admin/photo/:id', requireAdminAuth, (req, res) => {
  const adminId = req.params.id;
  
  const file = req.files?.profile_photo;
  
  if (!file) return res.status(400).json({ error: 'No file uploaded' });
  
  const buf = file.data;
  const mime = file.mimetype || 'image/jpeg';
  
  db.query('UPDATE admin SET profile_photo = ?, photo_mime = ? WHERE id = ?', [buf, mime, adminId], (err) => {
    if (err) return res.status(500).json({ error: 'Server error' });
    
    // Send a cache-busting token based on current time
    res.json({ 
      msg: 'Profile image updated', 
      image_url: `/api/auth/admin/photo/${adminId}`,
      t: Date.now() 
    });
  });
});
    
  // Delete admin photo - now protected
  router.delete('/admin/photo', requireAdminAuth, (req, res) => {
    const adminId = req.session.adminId;
    
    db.query('UPDATE admin SET profile_photo = NULL WHERE id = ?', [adminId], (err) => {
      if (err) return res.status(500).json({ error: 'Server error' });
      res.json({ msg: 'Profile image removed', removed: true });
    });
  });
    
  // Debug route to check student data
  router.get('/debug/student/:email', (req, res) => {
    const email = req.params.email;
    db.query('SELECT * FROM students WHERE email = ?', [email], (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (results.length === 0) {
        return res.status(404).json({ msg: 'Student not found' });
      }
      // Don't send password hash in response
      const student = results[0];
      const { password, ...studentData } = student;
      res.json(studentData);
    });
  });
    
  router.get('/student-by-email', (req, res) => {
    const email = req.query.email;
    if (!email) return res.status(400).json({ msg: 'Email is required' });
    db.query('SELECT username, email, mobile_number, referral_id FROM students WHERE email = ?', [email], (err, rows) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (!rows || rows.length === 0) return res.status(404).json({ msg: 'Student not found' });
      res.json(rows[0]);
    });
  });
    
  // POST /api/auth/admin/change-password
  router.post('/admin/change-password', requireAdminAuth, async (req, res) => {
    const adminId = req.session.adminId;
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ msg: 'Old and new password are required.' });
    }
    db.query('SELECT password FROM admin WHERE id = ?', [adminId], async (err, rows) => {
      if (err) return res.status(500).json({ msg: 'Server error' });
      if (!rows || rows.length === 0) return res.status(404).json({ msg: 'Admin not found' });
      const admin = rows[0];
      const isMatch = await bcrypt.compare(oldPassword, admin.password);
      if (!isMatch) return res.status(400).json({ msg: 'Old password is incorrect.' });
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(newPassword, salt);
      db.query('UPDATE admin SET password = ? WHERE id = ?', [hashed, adminId], (err2) => {
        if (err2) return res.status(500).json({ msg: 'Server error' });
        res.json({ msg: 'Password updated successfully.' });
      });
    });
  });

  // Admin forgot password route - Updated
  router.post('/admin/forgot-password', (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }
      
      // Convert email to lowercase for consistency
      const normalizedEmail = email.toLowerCase();
      
      // Check if email exists in admin table and is verified
      db.query('SELECT * FROM admin WHERE email = ? AND is_verified = 1', [normalizedEmail], async (err, results) => {
        if (err) {
          console.error('Database error checking admin:', err);
          return res.status(500).json({ error: 'Server error' });
        }
        
        if (results.length === 0) {
          // Admin doesn't exist or not verified
          return res.status(404).json({ 
            error: 'Email not found or not verified',
            emailSent: false
          });
        }
        
        // Generate OTP
        const otp = generateOTP();
        const resetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes from now
        
        console.log(`Generated OTP for ${normalizedEmail}: ${otp}, expires at: ${resetExpires}`);
        
        // First, delete any existing token for this email
        db.query('DELETE FROM password_resets WHERE email = ?', [normalizedEmail], (err) => {
          if (err) {
            console.error('Error deleting existing reset token:', err);
            // Continue even if delete fails
          }
          
          // Insert new reset token
          db.query(
            'INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)',
            [normalizedEmail, otp, resetExpires],
            async (err, result) => {
              if (err) {
                console.error('Database error during token insertion:', err);
                return res.status(500).json({ error: 'Server error' });
              }
              
              console.log(`Reset token stored with ID: ${result.insertId}`);
              
              // Send reset email
              const emailSent = await sendPasswordResetEmail(normalizedEmail, otp);
              
              if (emailSent) {
                res.status(200).json({ 
                  msg: 'Reset code sent to your email',
                  emailSent: true
                });
              } else {
                res.status(500).json({ 
                  error: 'Failed to send reset email. Please try again.',
                  emailSent: false
                });
              }
            }
          );
        });
      });
    } catch (error) {
      console.error('Unexpected error in admin forgot password:', error);
      res.status(500).json({ error: 'Server error' });
    }
  });

  // Admin reset password route - Enhanced version
  router.post('/admin/reset-password', async (req, res) => {
    try {
      const { email, otp, password } = req.body;
      
      if (!email || !otp || !password) {
        return res.status(400).json({ error: 'Email, OTP, and password are required' });
      }
      
      // Convert email to lowercase for consistency
      const normalizedEmail = email.toLowerCase();
      
      console.log(`Reset attempt for email: ${normalizedEmail}, OTP: ${otp}`);
      
      // Check if reset token exists and is valid
      db.query(
        'SELECT * FROM password_resets WHERE email = ? AND token = ? AND expires_at > NOW()',
        [normalizedEmail, otp],
        async (err, results) => {
          if (err) {
            console.error('Database error checking reset token:', err);
            return res.status(500).json({ error: 'Server error' });
          }
          
          console.log(`Reset token query results: ${results.length} records found`);
          
          if (results.length === 0) {
            // Let's check if there's any token for this email, even if expired
            db.query(
              'SELECT * FROM password_resets WHERE email = ?',
              [normalizedEmail],
              async (err, debugResults) => {
                if (err) {
                  console.error('Debug query error:', err);
                } else {
                  console.log(`Debug: Found ${debugResults.length} records for email ${normalizedEmail}`);
                  if (debugResults.length > 0) {
                    console.log(`Debug: Token: ${debugResults[0].token}, Expires: ${debugResults[0].expires_at}`);
                  }
                }
              }
            );
            
            return res.status(400).json({ error: 'Invalid or expired reset code' });
          }
          
          // Check if this is a password update request (not just OTP verification)
          if (password !== "placeholder") {
            console.log("Processing password update");
            
            // Check if admin exists
            db.query('SELECT * FROM admin WHERE email = ?', [normalizedEmail], async (err, adminResults) => {
              if (err) {
                console.error('Database error checking admin:', err);
                return res.status(500).json({ error: 'Server error' });
              }
              
              if (adminResults.length === 0) {
                return res.status(404).json({ error: 'Admin not found' });
              }
              
              const admin = adminResults[0];
              
              // Hash new password
              const salt = await bcrypt.genSalt(10);
              const hashedPassword = await bcrypt.hash(password, salt);
              
              // Update password
              db.query(
                'UPDATE admin SET password = ? WHERE id = ?',
                [hashedPassword, admin.id],
                (err) => {
                  if (err) {
                    console.error('Database error updating password:', err);
                    return res.status(500).json({ error: 'Server error' });
                  }
                  
                  // Only delete the token AFTER successfully updating the password
                  db.query(
                    'DELETE FROM password_resets WHERE email = ?',
                    [normalizedEmail],
                    (err) => {
                      if (err) {
                        console.error('Error deleting reset token:', err);
                        // Continue even if delete fails
                      }
                      
                      console.log(`Password updated successfully for admin: ${admin.id}`);
                      res.status(200).json({ 
                        msg: 'Password reset successfully. You can now login with your new password.'
                      });
                    }
                  );
                }
              );
            });
          } else {
            // This is just OTP verification, not password update
            console.log("OTP verification successful, proceeding to password reset step");
            res.status(200).json({ 
              msg: 'OTP verified successfully'
            });
          }
        }
      );
    } catch (error) {
      console.error('Unexpected error in admin reset password:', error);
      res.status(500).json({ error: 'Server error' });
    }
  });

    // Modified registration endpoint
  router.post('/register', async (req, res) => {
    try {
      const { username, email, password, mobileNumber, referralId } = req.body;
      
      console.log('Registration attempt:', { username, email, mobileNumber, referralId });
      
      if (!username || !email || !password || !mobileNumber) {
        return res.status(400).json({ msg: 'All fields are required' });
      }
      
      // First verify that the email was verified via OTP
      db.query(
        'SELECT * FROM student_otps WHERE email = ? AND expires_at > NOW()',
        [email],
        async (err, otpResults) => {
          if (err) {
            console.error('Database error checking OTP:', err);
            return res.status(500).json({ msg: 'Server error' });
          }
          
          if (otpResults.length === 0) {
            return res.status(400).json({ msg: 'Email not verified. Please verify your email first.' });
          }
          
          // Check if email already exists in students table
          db.query('SELECT * FROM students WHERE email = ?', [email], async (err, results) => {
            if (err) {
              console.error('Database error:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            if (results.length > 0) {
              return res.status(400).json({ msg: 'Email already exists' });
            }
            
            // If referralId is provided, check the partner's status
            if (referralId) {
              db.query('SELECT status FROM partners WHERE referral_id = ?', [referralId], (err, partnerResults) => {
                if (err) {
                  console.error('Database error checking partner:', err);
                  return res.status(500).json({ msg: 'Server error' });
                }
                
                // If partner exists and status is not 'Active', return error
                if (partnerResults.length > 0 && partnerResults[0].status !== 'Active') {
                  return res.status(400).json({ msg: 'The referral ID is not active. Please use an active referral ID.' });
                }
                
                // If partner doesn't exist, we can still proceed (referral ID is optional)
                // But if the partner exists and is active, we proceed
                proceedWithRegistration();
              });
            } else {
              // No referral ID provided, proceed with registration
              proceedWithRegistration();
            }
            
            function proceedWithRegistration() {
              // Hash password
              bcrypt.genSalt(10, (err, salt) => {
                if (err) {
                  console.error('Error generating salt:', err);
                  return res.status(500).json({ msg: 'Server error' });
                }
                
                bcrypt.hash(password, salt, (err, hashedPassword) => {
                  if (err) {
                    console.error('Error hashing password:', err);
                    return res.status(500).json({ msg: 'Server error' });
                  }
                  
                  // Insert user into students table
                  db.query(
                    'INSERT INTO students (username, email, password, mobile_number, referral_id, is_verified) VALUES (?, ?, ?, ?, ?, 1)',
                    [username, email, hashedPassword, mobileNumber, referralId],
                    (err, result) => {
                      if (err) {
                        console.error('Database error during insert:', err);
                        return res.status(500).json({ msg: 'Server error' });
                      }
                      
                      console.log('User inserted successfully. Insert ID:', result.insertId);
                      
                      // Delete the OTP record after successful registration
                      db.query('DELETE FROM student_otps WHERE email = ?', [email], (err) => {
                        if (err) {
                          console.error('Error deleting OTP record:', err);
                          // Continue even if delete fails
                        }
                      });
                      
                      res.status(201).json({ 
                        msg: 'Registration successful.',
                        userId: result.insertId
                      });
                    }
                  );
                });
              });
            }
          });
        }
      );
    } catch (error) {
      console.error('Unexpected error in registration:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  return router;
};