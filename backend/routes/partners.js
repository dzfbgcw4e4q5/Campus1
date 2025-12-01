const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]; // Bearer token

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token is required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// Generate unique referral ID
function generateReferralId() {
  return crypto.randomBytes(8).toString('hex');
}

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Validation functions
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validateAadhaar = (aadhaar) => {
  const re = /^\d{12}$/;
  return re.test(aadhaar);
};

const validatePAN = (pan) => {
  const re = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return re.test(pan);
};

const validateMobile = (mobile) => {
  const re = /^\d{10}$/;
  return re.test(mobile);
};

const validateIFSC = (ifsc) => {
  const re = /^[A-Z]{4}[0-9]{7}$/;
  return re.test(ifsc);
};

const validateAccountNumber = (accountNumber) => {
  // Account numbers are typically 9-18 digits
  const re = /^\d{9,18}$/;
  return re.test(accountNumber);
};

module.exports = (db) => {
  // Function to check if referral ID already exists
  const isReferralIdUnique = (referralId) => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT id FROM referrals WHERE referral_id = ?';
      db.query(sql, [referralId], (err, results) => {
        if (err) {
          reject(err);
        } else {
          resolve(results.length === 0);
        }
      });
    });
  };

  // Function to generate a unique referral ID
  const generateUniqueReferralId = async () => {
    let referralId;
    let isUnique = false;
    
    while (!isUnique) {
      referralId = generateReferralId();
      isUnique = await isReferralIdUnique(referralId);
    }
    
    return referralId;
  };

  // Send referral link via email
  router.post('/send-email', async (req, res) => {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    try {
      // Generate a unique referral ID
      const referralId = await generateUniqueReferralId();
      const registrationLink = `https://campus1.in/partner/register?referral=${referralId}`;
      
      // Set expiration time (2 hours from now)
      const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
      
      // Save referral ID and email to database with expiration
      const sql = 'INSERT INTO referrals (referral_id, email, expires_at, created_at) VALUES (?, ?, ?, NOW())';
      db.query(sql, [referralId, email, expiresAt], async (err, result) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ success: false, message: 'Database error' });
        }

        // Send email
        const transporter = createTransporter();
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: email,
          subject: 'Partner Registration Invitation',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #0d6efd;">Partner Registration Invitation</h2>
              <p>You have been invited to become a partner with us!</p>
              <p>Please click the button below to complete your registration:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${registrationLink}" style="background-color: #0d6efd; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Register Now</a>
              </div>
              <p><strong>Note:</strong> This link will expire in 2 hours.</p>
              <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
              <p style="word-break: break-all;">${registrationLink}</p>
              <p>Thank you,<br>The Team</p>
            </div>
          `
        };

        await transporter.sendMail(mailOptions);
        
        res.json({ 
          success: true, 
          message: 'Referral link sent successfully',
          referralId,
          registrationLink
        });
      });
    } catch (error) {
      console.error('Error sending email:', error);
      res.status(500).json({ success: false, message: 'Failed to send email' });
    }
  });

  // Partner registration - Updated to handle all fields including college_commissions
  router.post('/register', async (req, res) => {
    const { 
      name, 
      email, 
      phone, 
      address, 
      referralId,
      password,
      companyName,
      companyType,
      gst,
      aadhaar,
      pan,
      bankName,
      accountNumber,
      ifsc,
      branch,
      contactName,
      registeredOffice,
      branchOffice,
      partnerReferenceNumber,
      college_commissions
    } = req.body;
    
    // Validate required fields
    if (!name || !email || !phone || !referralId || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, email, phone, referral ID, and password are required' 
      });
    }
    
    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please enter a valid email address' 
      });
    }
    
    // Validate phone number (10 digits)
    if (!validateMobile(phone)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone number must be exactly 10 digits' 
      });
    }
    
    // Validate Aadhaar if provided
    if (aadhaar && !validateAadhaar(aadhaar)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Aadhaar must be exactly 12 digits' 
      });
    }
    
    // Validate PAN if provided
    if (pan && !validatePAN(pan)) {
      return res.status(400).json({ 
        success: false, 
        message: 'PAN must be in the format ABCDE1234F' 
      });
    }
    
    // Validate IFSC if provided
    if (ifsc && !validateIFSC(ifsc)) {
      return res.status(400).json({ 
        success: false, 
        message: 'IFSC must be in the format ABCD0123456' 
      });
    }
    
    // Validate account number if provided
    if (accountNumber && !validateAccountNumber(accountNumber)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Account number must be 9-18 digits' 
      });
    }
    
    // First, check if the referral link is valid and not expired
    const checkSql = 'SELECT * FROM referrals WHERE referral_id = ? AND expires_at > NOW()';
    db.query(checkSql, [referralId], async (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      if (results.length === 0) {
        return res.status(400).json({ success: false, message: 'Invalid or expired referral link' });
      }
      
      // Check if the email matches the referral email
      const referral = results[0];
      if (email !== referral.email) {
        return res.status(400).json({ success: false, message: 'Email does not match the referral' });
      }

      // Check if email is verified
      const verifyCheckSql = 'SELECT verified FROM partner_otp_verification WHERE email = ? AND verified = 1';
      db.query(verifyCheckSql, [email], async (verifyErr, verifyResults) => {
        if (verifyErr) {
          console.error('Database error:', verifyErr);
          return res.status(500).json({ success: false, message: 'Database error' });
        }

        if (verifyResults.length === 0) {
          return res.status(400).json({ success: false, message: 'Email not verified' });
        }
        
        // Check for duplicate GST, PAN, Aadhaar, Bank Account, and Mobile Number
        let duplicateConditions = [];
        let duplicateParams = [];

        // Only add conditions for fields that have values
        if (gst) {
          duplicateConditions.push('gst = ?');
          duplicateParams.push(gst);
        }
        if (pan) {
          duplicateConditions.push('pan = ?');
          duplicateParams.push(pan);
        }
        if (aadhaar) {
          duplicateConditions.push('aadhaar = ?');
          duplicateParams.push(aadhaar);
        }
        if (accountNumber) {
          duplicateConditions.push('account_number = ?');
          duplicateParams.push(accountNumber);
        }
        if (phone) {
          duplicateConditions.push('phone = ?');
          duplicateParams.push(phone);
        }

        // Only proceed with duplicate check if there are conditions to check
        if (duplicateConditions.length > 0) {
          const duplicateCheckSql = `
            SELECT 
              CASE WHEN gst = ? THEN 'GST' END as duplicate_gst,
              CASE WHEN pan = ? THEN 'PAN' END as duplicate_pan,
              CASE WHEN aadhaar = ? THEN 'Aadhaar' END as duplicate_aadhaar,
              CASE WHEN account_number = ? THEN 'Bank Account' END as duplicate_account,
              CASE WHEN phone = ? THEN 'Phone Number' END as duplicate_phone
            FROM partners 
            WHERE ${duplicateConditions.join(' OR ')}
          `;
          
          // Combine all parameters for the query
          const allParams = [gst, pan, aadhaar, accountNumber, phone, ...duplicateParams];
          
          db.query(duplicateCheckSql, allParams, (dupErr, dupResults) => {
            if (dupErr) {
              console.error('Database error checking duplicates:', dupErr);
              return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            if (dupResults.length > 0) {
              const duplicates = [];
              dupResults.forEach(row => {
                if (row.duplicate_gst) duplicates.push(row.duplicate_gst);
                if (row.duplicate_pan) duplicates.push(row.duplicate_pan);
                if (row.duplicate_aadhaar) duplicates.push(row.duplicate_aadhaar);
                if (row.duplicate_account) duplicates.push(row.duplicate_account);
                if (row.duplicate_phone) duplicates.push(row.duplicate_phone);
              });
              
              if (duplicates.length > 0) {
                return res.status(400).json({ 
                  success: false, 
                  message: `The following fields are already registered: ${duplicates.join(', ')}`,
                  duplicateFields: duplicates
                });
              }
            }
            
            // No duplicates found, proceed with registration
            proceedWithRegistration();
          });
        } else {
          // No fields to check for duplicates, proceed with registration
          proceedWithRegistration();
        }
        
        async function proceedWithRegistration() {
          try {
            // Hash the password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            
            // Check if the edited referral ID already exists in referrals table
            const checkEditedReferralSql = 'SELECT * FROM referrals WHERE referral_id = ?';
            db.query(checkEditedReferralSql, [partnerReferenceNumber], async (editedErr, editedResults) => {
              if (editedErr) {
                console.error('Database error checking edited referral:', editedErr);
                return res.status(500).json({ success: false, message: 'Database error' });
              }
              
              // If the edited referral ID doesn't exist in referrals table, insert it
              if (editedResults.length === 0) {
                const insertEditedReferralSql = 'INSERT INTO referrals (referral_id, email, expires_at, created_at) VALUES (?, ?, ?, NOW())';
                db.query(insertEditedReferralSql, [partnerReferenceNumber, email, new Date(Date.now() + 2 * 60 * 60 * 1000)], (insertErr) => {
                  if (insertErr) {
                    console.error('Database error inserting edited referral:', insertErr);
                    return res.status(500).json({ success: false, message: 'Database error' });
                  }
                  
                  // Now proceed with partner registration using the edited referral ID
                  insertPartner(hashedPassword);
                });
              } else {
                // Edited referral ID already exists, proceed with registration
                insertPartner(hashedPassword);
              }
            });
            
            function insertPartner(hashedPassword) {
              // Fixed SQL query with correct number of placeholders (removed city, state, country, zip_code, contact_person, contact_mobile)
              const insertSql = `INSERT INTO partners 
                (name, email, phone, address, referral_id, password, 
                company_name, company_type, gst, aadhaar, pan, bank_name, 
                account_number, ifsc, branch, registered_office, 
                branch_office, partner_reference_number, college_commissions, created_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
                
              const params = [
                contactName, 
                email, 
                phone, 
                address, 
                partnerReferenceNumber, // referral_id: edited referral ID
                hashedPassword,
                companyName,
                companyType,
                gst, // This can be null if not provided
                aadhaar,
                pan,
                bankName,
                accountNumber,
                ifsc,
                branch,
                registeredOffice,
                branchOffice,
                partnerReferenceNumber, // partner_reference_number: also edited referral ID
                JSON.stringify(college_commissions || [])
              ];
              
              db.query(insertSql, params, (err, result) => {
                if (err) {
                  console.error('Database error:', err);
                  return res.status(500).json({ success: false, message: 'Database error' });
                }
                
                // Mark the original referral as used
                const updateSql = 'UPDATE referrals SET used = 1 WHERE referral_id = ?';
                db.query(updateSql, [referralId], (updateErr) => {
                  if (updateErr) {
                    console.error('Database error:', updateErr);
                    // Not critical, so we continue
                  }
                });
                
                res.json({ success: true, message: 'Partner registered successfully', partnerId: result.insertId });
              });
            }
          } catch (error) {
            console.error('Server error:', error);
            res.status(500).json({ success: false, message: 'Server error' });
          }
        }
      });
    });
  });

  router.post('/check-field-unique', (req, res) => {
    const { field, value } = req.body;
    
    if (!field || !value) {
      return res.status(400).json({ success: false, message: 'Field and value are required' });
    }
    
    let dbField;
    if (field === 'gst') dbField = 'gst';
    else if (field === 'pan') dbField = 'pan';
    else if (field === 'aadhaar') dbField = 'aadhaar'; // Added Aadhaar field check
    else if (field === 'accountNumber') dbField = 'account_number';
    else if (field === 'phone') dbField = 'phone';
    else {
      return res.status(400).json({ success: false, message: 'Invalid field' });
    }
    
    const sql = `SELECT id FROM partners WHERE ${dbField} = ?`;
    db.query(sql, [value], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      res.json({ 
        success: true, 
        unique: results.length === 0 
      });
    });
  });

  // Get all partners
  router.get('/', (req, res) => {
    const sql = 'SELECT * FROM partners ORDER BY created_at DESC';
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      // Parse college_commissions for each partner
      const partners = results.map(partner => {
        if (partner.college_commissions) {
          try {
            partner.college_commissions = typeof partner.college_commissions === 'string' 
              ? JSON.parse(partner.college_commissions) 
              : partner.college_commissions;
          } catch (e) {
            console.error('Error parsing college commissions JSON:', e);
            partner.college_commissions = [];
          }
        } else {
          partner.college_commissions = [];
        }
        return partner;
      });
      
      res.json({ success: true, partners });
    });
  });

  // Check if referral link is valid
  router.get('/check-link', (req, res) => {
    const { referralId } = req.query;
    
    if (!referralId) {
      return res.status(400).json({ success: false, message: 'Referral ID is required' });
    }

    const sql = 'SELECT * FROM referrals WHERE referral_id = ? AND expires_at > NOW()';
    db.query(sql, [referralId], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      if (results.length === 0) {
        return res.status(400).json({ success: false, message: 'This link has expired or is invalid' });
      }
      
      // Return the referral email along with the success message
      const referral = results[0];
      res.json({ 
        success: true, 
        message: 'Link is valid',
        email: referral.email
      });
    });
  });

  // Login endpoint
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ 
      success: false, 
      message: 'Email and password are required' 
    });
  }

  try {
    // Find partner by email (without status filter to check status)
    const sql = 'SELECT * FROM partners WHERE email = ?';
    db.query(sql, [email], async (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ 
          success: false, 
          message: 'Database error' 
        });
      }

      if (results.length === 0) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid email or password' 
        });
      }

      const partner = results[0];
      
      // Check if partner account is active
      if (partner.status !== 'Active') {
        return res.status(401).json({ 
          success: false, 
          message: `Your account is ${partner.status}. Please contact support.`,
          errorType: 'account_inactive'
        });
      }
      
      // Compare password
      const isMatch = await bcrypt.compare(password, partner.password);
      if (!isMatch) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid email or password' 
        });
      }

      // Create JWT token
      const token = jwt.sign(
        { id: partner.id, email: partner.email },
        process.env.JWT_SECRET || 'your_jwt_secret',
        { expiresIn: '24h' }
      );

      // Remove password from response by creating a new object without it
      const partnerData = { ...partner };
      delete partnerData.password;

      res.json({
        success: true,
        message: 'Login successful',
        token,
        partner: partnerData
      });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

  // Email verification endpoint
  router.post('/verify-email', async (req, res) => {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    try {
      // First check if email is already registered
      const checkEmailSql = 'SELECT id FROM partners WHERE email = ?';
      db.query(checkEmailSql, [email], async (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        // If email already exists, return error
        if (results.length > 0) {
          return res.status(400).json({ 
            success: false, 
            message: 'This email is already registered' 
          });
        }
        
        // Generate a random 6-digit code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Store the verification code with expiration (e.g., 15 minutes)
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
        
        // Save to database
        const sql = 'INSERT INTO partner_otp_verification (email, code, expires_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE code = ?, expires_at = ?';
        db.query(sql, [email, verificationCode, expiresAt, verificationCode, expiresAt], (err) => {
          if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
          }
          
          // Send email with verification code
          const transporter = createTransporter();
          const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Partner Email Verification',
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #0d6efd;">Partner Email Verification</h2>
                <p>You are almost there! Please use the verification code below to verify your email address.</p>
                <div style="text-align: center; margin: 30px 0;">
                  <span style="background-color: #0d6efd; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">${verificationCode}</span>
                </div>
                <p><strong>Note:</strong> This code will expire in 15 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
                <p>Thank you,<br>The Team</p>
              </div>
            `
          };

          transporter.sendMail(mailOptions, (error) => {
            if (error) {
              console.error('Error sending email:', error);
              return res.status(500).json({ success: false, message: 'Failed to send verification email' });
            }
            
            res.json({ 
              success: true, 
              message: 'Verification code sent successfully'
            });
          });
        });
      });
    } catch (error) {
      console.error('Server error:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  // Verify email code endpoint
  router.post('/verify-code', (req, res) => {
    const { email, code } = req.body;
    
    if (!email || !code) {
      return res.status(400).json({ success: false, message: 'Email and code are required' });
    }

    const sql = 'SELECT * FROM partner_otp_verification WHERE email = ? AND code = ? AND expires_at > NOW()';
    db.query(sql, [email, code], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
    }
    
      if (results.length === 0) {
        return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });
      }
      
      // Mark email as verified
      const updateSql = 'UPDATE partner_otp_verification SET verified = 1 WHERE email = ?';
      db.query(updateSql, [email], (updateErr) => {
        if (updateErr) {
          console.error('Database error:', updateErr);
          // Not critical, so we continue
        }
        
        res.json({ 
          success: true, 
          message: 'Email verified successfully'
        });
      });
    });
  });

  // Get partner contact details - Updated to remove contact_person and contact_mobile
  router.get('/contact', verifyToken, (req, res) => {
    const partnerId = req.user.id;
    
    const sql = `
      SELECT email, name, registered_office, branch_office,phone
      FROM partners 
      WHERE id = ?
    `;
    
    db.query(sql, [partnerId], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ success: false, message: 'Partner not found' });
      }
      
      const contactData = results[0];
      
      res.json({
        success: true,
        contact: {
          email: contactData.email,
          name: contactData.name,
          registeredOffice: contactData.registered_office,
          branchOffice: contactData.branch_office,
          phone: contactData.phone
        }
      });
    });
  });

  // Get partner administration details
  router.get('/administration', verifyToken, (req, res) => {
    const partnerId = req.user.id;
    
    const sql = `
      SELECT company_name, company_type, gst, aadhaar, pan,  
             bank_name, account_number, ifsc, branch
      FROM partners 
      WHERE id = ?
    `;
    
    db.query(sql, [partnerId], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ success: false, message: 'Partner not found' });
      }
      
      const adminData = results[0];
      
      res.json({
        success: true,
        administration: {
          companyName: adminData.company_name,
          companyType: adminData.company_type,
          gst: adminData.gst,
          aadhaar: adminData.aadhaar,
          pan: adminData.pan,
          companyPan: adminData.company_pan,
          companyGst: adminData.company_gst,
          bankName: adminData.bank_name,
          accountNumber: adminData.account_number,
          ifsc: adminData.ifsc,
          branch: adminData.branch
        }
      });
    });
  });

  // Get partner's students with commission calculation
  router.get('/students', verifyToken, (req, res) => {
    const partnerId = req.user.id;
    
    // First, get partner details including college commissions
    const partnerSql = 'SELECT college_commissions FROM partners WHERE id = ?';
    db.query(partnerSql, [partnerId], (err, partnerResults) => {
      if (err) {
        console.error('Database error fetching partner:', err);
        return res.status(500).json({ success: false, message: 'Database error', details: err.message });
      }
      
      if (partnerResults.length === 0) {
        return res.status(404).json({ success: false, message: 'Partner not found' });
      }
      
      const partnerData = partnerResults[0];
      let collegeCommissions = [];
      
      // Parse college commissions if available
      if (partnerData.college_commissions) {
        try {
          // Handle both string and object cases
          if (typeof partnerData.college_commissions === 'string') {
            collegeCommissions = JSON.parse(partnerData.college_commissions);
          } else {
            collegeCommissions = partnerData.college_commissions;
          }
          
          // Ensure it's an array
          if (!Array.isArray(collegeCommissions)) {
            collegeCommissions = [];
          }
        } catch (e) {
          console.error('Error parsing college commissions JSON:', e);
          collegeCommissions = [];
        }
      }
      
      // Get partner's referral_id
      const getReferralSql = 'SELECT referral_id FROM partners WHERE id = ?';
      db.query(getReferralSql, [partnerId], (err, results) => {
        if (err) {
          console.error('Database error fetching referral ID:', err);
          return res.status(500).json({ success: false, message: 'Database error', details: err.message });
        }
        
        if (results.length === 0) {
          return res.status(404).json({ success: false, message: 'Partner not found' });
        }
        
        const referralId = results[0].referral_id;
        
        // Get enrolled students referred by this partner
        const studentsSql = `
          SELECT 
            e.id,
            CONCAT(e.fname, ' ', e.lname) AS name,
            e.email,
            p.university_name AS university,
            p.course_name AS course,
            e.course_fees AS amount,
            e.created_at AS date_joined
          FROM enroll e
          LEFT JOIN programs p ON p.id = e.course_id
          WHERE e.email IN (
            SELECT email FROM students WHERE referral_id = ?
          )
          ORDER BY e.created_at ASC
        `;
        
        db.query(studentsSql, [referralId], (err, students) => {
          if (err) {
            console.error('Database error fetching students:', err);
            return res.status(500).json({ success: false, message: 'Database error', details: err.message });
          }
          
          // Group students by university
          const studentsByUniversity = {};
          students.forEach(student => {
            const university = student.university;
            if (!studentsByUniversity[university]) {
              studentsByUniversity[university] = [];
            }
            studentsByUniversity[university].push(student);
          });
          
          // Function to calculate commission based on university and student position
          const calculateCommission = (university, position) => {
            // If no university or no college commissions, return 0 commission
            if (!university || !collegeCommissions.length) {
              console.log('No university or college commissions');
              return {
                commissionRate: 0,
                commissionType: 'none'
              };
            }
            
            // Normalize the university name: remove non-alphanumeric (except spaces) and convert to lower case
            const normalize = (str) => str.replace(/[^a-z0-9\s]/gi, '').toLowerCase().trim();
            const normalizedUniversity = normalize(university);
            
            console.log(`Normalized university: "${normalizedUniversity}"`);
            
            let matchedCollege = null;
            
            // Try to match university name with college name
            for (const college of collegeCommissions) {
              if (college.collegeName) {
                const normalizedCollegeName = normalize(college.collegeName);
                console.log(`Comparing with college: "${normalizedCollegeName}"`);
                
                // Check if the normalized college name is a substring of the normalized university or vice versa
                if (normalizedUniversity.includes(normalizedCollegeName) || normalizedCollegeName.includes(normalizedUniversity)) {
                  matchedCollege = college;
                  console.log(`Matched college:`, college);
                  break;
                }
              }
            }
            
            if (!matchedCollege) {
              console.log('No matching college found');
              return {
                commissionRate: 0,
                commissionType: 'none'
              };
            }
            
            if (!matchedCollege.commissionRanges || !Array.isArray(matchedCollege.commissionRanges)) {
              console.log('No commission ranges found for matched college');
              return {
                commissionRate: 0,
                commissionType: 'none'
              };
            }
            
            // Sort commission ranges by min value to ensure proper order
            const sortedRanges = [...matchedCollege.commissionRanges].sort((a, b) => {
              const aMin = parseInt(a.min) || 0;
              const bMin = parseInt(b.min) || 0;
              return aMin - bMin;
            });
            
            console.log('Sorted ranges:', sortedRanges);
            
            // Find applicable commission range based on student position
            for (const range of sortedRanges) {
              // Handle different range formats
              let min, max;
              
              if (range.range) {
                // Format: "1:10" or "1:∞"
                const rangeParts = range.range.split(':');
                min = parseInt(rangeParts[0]) || 0;
                max = rangeParts[1] === '∞' ? Infinity : parseInt(rangeParts[1]) || Infinity;
              } else if (range.min !== undefined && range.max !== undefined) {
                // Format: { min: 1, max: 10 }
                min = parseInt(range.min) || 0;
                max = range.max === null ? Infinity : parseInt(range.max) || Infinity;
              } else {
                // Skip invalid range
                continue;
              }
              
              // Fix the third range to start at 21 instead of 31 (as per requirement)
              if (min === 31) {
                min = 21;
              }
              
              console.log(`Checking position ${position} against range ${min}:${max === Infinity ? '∞' : max}`);
              
              // Check if student position falls within this range
              if (position >= min && (max === Infinity || position <= max)) {
                console.log(`Found matching range. Commission rate: ${range.commission}`);
                return {
                  commissionRate: range.commission || 0,
                  commissionType: 'college',
                  commissionRange: range.range || `${min}:${max === Infinity ? '∞' : max}`,
                  collegeName: matchedCollege.collegeName
                };
              }
            }
            
            console.log('No matching range found for position', position);
            return {
              commissionRate: 0,
              commissionType: 'none'
            };
          };
          
          // Process students to add commission data
          const studentsWithCommission = [];
          
          // For each university, sort students by enrollment date and assign positions
          Object.keys(studentsByUniversity).forEach(university => {
            const universityStudents = studentsByUniversity[university];
            
            // Sort students by enrollment date (created_at)
            universityStudents.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
            
            // Assign position to each student and calculate commission
            universityStudents.forEach((student, index) => {
              const position = index + 1; // Position starts at 1
              const amount = Number(student.amount) || 0;
              const commissionInfo = calculateCommission(university, position);
              const commissionAmount = (amount * commissionInfo.commissionRate) / 100;
              
              studentsWithCommission.push({
                ...student,
                amount,
                partnerAmount: Number(commissionAmount.toFixed(2)),
                commissionRate: commissionInfo.commissionRate,
                commissionType: commissionInfo.commissionType,
                commissionRange: commissionInfo.commissionRange || null,
                collegeName: commissionInfo.collegeName || null,
                studentPosition: position  // Add student position for display
              });
            });
          });
          
          res.json({
            success: true,
            students: studentsWithCommission
          });
        });
      });
    });
  });

  // Get partner dashboard data (referral ID and commission)
// Get partner dashboard data (referral ID and commission)
router.get('/dashboard', verifyToken, (req, res) => {
  const partnerId = req.user.id;
  
  const sql = `
    SELECT referral_id, college_commissions, status
    FROM partners 
    WHERE id = ?
  `;
  
  db.query(sql, [partnerId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }
    
    const partnerData = results[0];
    let defaultCommission = 0;
    
    // Parse college commissions to get default commission
    if (partnerData.college_commissions) {
      try {
        const collegeCommissions = typeof partnerData.college_commissions === 'string' 
          ? JSON.parse(partnerData.college_commissions) 
          : partnerData.college_commissions;
        
        // Find the first commission rate from the first college with ranges
        if (Array.isArray(collegeCommissions) && collegeCommissions.length > 0) {
          const firstCollege = collegeCommissions[0];
          if (firstCollege.commissionRanges && Array.isArray(firstCollege.commissionRanges) && firstCollege.commissionRanges.length > 0) {
            defaultCommission = firstCollege.commissionRanges[0].commission || 0;
          }
        }
      } catch (e) {
        console.error('Error parsing college commissions JSON:', e);
      }
    }
    
    res.json({
      success: true,
      dashboard: {
        partnerId: partnerData.referral_id,
        commission: defaultCommission,
        status: partnerData.status // Ensure status is included
      }
    });
  });
});

  // Change password endpoint
  router.post('/change-password', verifyToken, async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const partnerId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Current password and new password are required' 
      });
    }

    // Check if new password meets requirements
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'New password must be at least 6 characters long' 
      });
    }

    try {
      // Fetch the current password hash from the database
      const sql = 'SELECT password FROM partners WHERE id = ?';
      db.query(sql, [partnerId], async (err, results) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        if (results.length === 0) {
          return res.status(404).json({ 
            success: false, 
            message: 'Partner not found' 
          });
        }

        const partner = results[0];
        
        // Compare current password
        const isMatch = await bcrypt.compare(currentPassword, partner.password);
        if (!isMatch) {
          return res.status(401).json({ 
            success: false, 
            message: 'Current password is incorrect' 
          });
        }

        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        const hashedNewPassword = await bcrypt.hash(newPassword, salt);

        // Update the password in the database
        const updateSql = 'UPDATE partners SET password = ? WHERE id = ?';
        db.query(updateSql, [hashedNewPassword, partnerId], (updateErr) => {
          if (updateErr) {
            console.error('Database error:', updateErr);
            return res.status(500).json({ 
              success: false, 
              message: 'Failed to update password' 
            });
          }

          res.json({
            success: true,
            message: 'Password changed successfully'
          });
        });
      });
    } catch (error) {
      console.error('Server error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Server error' 
      });
    }
  });


// Add this endpoint to delete a payment
router.delete('/payments/:id', verifyToken, (req, res) => {
  const paymentId = req.params.id;
  const userId = req.user.id;
  const userRole = req.user.role || 'partner'; // Default to partner if role not set
  
  // First, check if the payment exists and get the partner_id
  const checkSql = 'SELECT partner_id FROM payments WHERE id = ?';
  db.query(checkSql, [paymentId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }
    
    const payment = results[0];
    
    // If user is a partner, check if the payment belongs to them
    if (userRole !== 'superadmin' && userRole !== 'admin' && payment.partner_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'You do not have permission to delete this payment' 
      });
    }
    
    // Proceed to delete
    const deleteSql = 'DELETE FROM payments WHERE id = ?';
    db.query(deleteSql, [paymentId], (err, result) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      res.json({ 
        success: true, 
        message: 'Payment deleted successfully' 
      });
    });
  });
});

// Update partner endpoint (including college_commissions, referral_id, and secure password update)
router.put('/:id', verifyToken, async (req, res) => {
  const partnerId = req.params.id;
  const {
    name,
    email,
    phone,
    address,
    company_name,
    company_type,
    gst,
    aadhaar,
    pan,
    company_pan,
    company_gst,
    bank_name,
    account_number,
    ifsc,
    branch,
    registered_office,
    branch_office,
    partner_reference_number,
    status,
    college_commissions,
    referral_id,
    newPassword // Field for password update
  } = req.body;

  // Validate required fields
  if (!name || !email || !phone) {
    return res.status(400).json({ 
      success: false, 
      message: 'Name, email, and phone are required' 
    });
  }
  
  // Validate email format
  if (!validateEmail(email)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please enter a valid email address' 
    });
  }
  
  // Validate phone number (10 digits)
  if (!validateMobile(phone)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Phone number must be exactly 10 digits' 
    });
  }
  
  // Validate Aadhaar if provided
  if (aadhaar && !validateAadhaar(aadhaar)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Aadhaar must be exactly 12 digits' 
    });
  }
  
  // Validate PAN if provided
  if (pan && !validatePAN(pan)) {
    return res.status(400).json({ 
      success: false, 
      message: 'PAN must be in the format ABCDE1234F' 
    });
  }
  
  // Validate IFSC if provided
  if (ifsc && !validateIFSC(ifsc)) {
    return res.status(400).json({ 
      success: false, 
      message: 'IFSC must be in the format ABCD0123456' 
    });
  }
  
  // Validate account number if provided
  if (account_number && !validateAccountNumber(account_number)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Account number must be 9-18 digits' 
    });
  }

  // First, get the current partner data to compare against
  const getPartnerSql = 'SELECT * FROM partners WHERE id = ?';
  db.query(getPartnerSql, [partnerId], async (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    const existingPartner = results[0];
    
    // Process password if provided
    let hashedPassword = existingPartner.password; // Default to existing password
    
    if (newPassword) {
      // --- NEW PASSWORD VALIDATION LOGIC ---
      // Regex for at least 8 characters, one uppercase, one lowercase, one number, and one special character
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

      if (!passwordRegex.test(newPassword)) {
        return res.status(400).json({ 
          success: false, 
          message: 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.' 
        });
      }
      
      // Hash the new password
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(newPassword, salt);
    }

    // Check for duplicates excluding the current partner
    let duplicateConditions = [];
    let duplicateParams = [];
    let duplicateFields = [];

    // Check email if changed
    if (email && email !== existingPartner.email) {
      duplicateConditions.push('email = ?');
      duplicateParams.push(email);
      duplicateFields.push('Email');
    }

    // Check phone if changed
    if (phone && phone !== existingPartner.phone) {
      duplicateConditions.push('phone = ?');
      duplicateParams.push(phone);
      duplicateFields.push('Phone');
    }

    // Check GST if changed and provided
    if (gst && gst !== existingPartner.gst) {
      duplicateConditions.push('gst = ?');
      duplicateParams.push(gst);
      duplicateFields.push('GST');
    }

    // Check PAN if changed and provided
    if (pan && pan !== existingPartner.pan) {
      duplicateConditions.push('pan = ?');
      duplicateParams.push(pan);
      duplicateFields.push('PAN');
    }

    // Check Aadhaar if changed and provided
    if (aadhaar && aadhaar !== existingPartner.aadhaar) {
      duplicateConditions.push('aadhaar = ?');
      duplicateParams.push(aadhaar);
      duplicateFields.push('Aadhaar');
    }

    // Check account number if changed and provided
    if (account_number && account_number !== existingPartner.account_number) {
      duplicateConditions.push('account_number = ?');
      duplicateParams.push(account_number);
      duplicateFields.push('Account Number');
    }

    // ALWAYS check referral_id for duplicates (even if unchanged to ensure uniqueness)
    const referralIdToCheck = referral_id || partner_reference_number || existingPartner.referral_id;
    if (referralIdToCheck) {
      duplicateConditions.push('referral_id = ?');
      duplicateParams.push(referralIdToCheck);
      duplicateFields.push('Referral ID');
    }

    // Only proceed with duplicate check if there are conditions to check
    if (duplicateConditions.length > 0) {
      const duplicateCheckSql = `
        SELECT 
          CASE WHEN email = ? THEN 'Email' END as duplicate_email,
          CASE WHEN phone = ? THEN 'Phone' END as duplicate_phone,
          CASE WHEN gst = ? THEN 'GST' END as duplicate_gst,
          CASE WHEN pan = ? THEN 'PAN' END as duplicate_pan,
          CASE WHEN aadhaar = ? THEN 'Aadhaar' END as duplicate_aadhaar,
          CASE WHEN account_number = ? THEN 'Account Number' END as duplicate_account,
          CASE WHEN referral_id = ? THEN 'Referral ID' END as duplicate_referral
        FROM partners 
        WHERE id != ? AND (${duplicateConditions.join(' OR ')})
      `;
      
      // Combine all parameters for the query
      const allParams = [
        email, phone, gst, pan, aadhaar, account_number, referralIdToCheck,
        partnerId, ...duplicateParams
      ];
      
      db.query(duplicateCheckSql, allParams, (dupErr, dupResults) => {
        if (dupErr) {
          console.error('Database error checking duplicates:', dupErr);
          return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (dupResults.length > 0) {
          const duplicates = [];
          dupResults.forEach(row => {
            if (row.duplicate_email) duplicates.push(row.duplicate_email);
            if (row.duplicate_phone) duplicates.push(row.duplicate_phone);
            if (row.duplicate_gst) duplicates.push(row.duplicate_gst);
            if (row.duplicate_pan) duplicates.push(row.duplicate_pan);
            if (row.duplicate_aadhaar) duplicates.push(row.duplicate_aadhaar);
            if (row.duplicate_account) duplicates.push(row.duplicate_account);
            if (row.duplicate_referral) duplicates.push(row.duplicate_referral);
          });
          
          if (duplicates.length > 0) {
            return res.status(400).json({ 
              success: false, 
              message: `The following fields are already registered with another partner: ${duplicates.join(', ')}`,
              duplicateFields: duplicates
            });
          }
        }
        
        // No duplicates found, proceed with update
        proceedWithUpdate();
      });
    } else {
      // No fields to check for duplicates, proceed with update
      proceedWithUpdate();
    }
    
    function proceedWithUpdate() {
      // Check if referral_id is being updated and if it exists in the referrals table
      if (referral_id && referral_id !== existingPartner.referral_id) {
        // Check if the new referral_id exists in the referrals table
        const checkReferralSql = 'SELECT * FROM referrals WHERE referral_id = ?';
        db.query(checkReferralSql, [referral_id], (referralErr, referralResults) => {
          if (referralErr) {
            console.error('Database error checking referral:', referralErr);
            return res.status(500).json({ success: false, message: 'Database error' });
          }
          
          // If referral doesn't exist, create it
          if (referralResults.length === 0) {
            const insertReferralSql = 'INSERT INTO referrals (referral_id, email, expires_at, created_at) VALUES (?, ?, ?, NOW())';
            const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours from now
            
            db.query(insertReferralSql, [referral_id, email, expiresAt], (insertErr) => {
              if (insertErr) {
                console.error('Database error inserting referral:', insertErr);
                return res.status(500).json({ success: false, message: 'Database error' });
              }
              
              // Now proceed with updating the partner
              updatePartner();
            });
          } else {
            // Referral exists, proceed with updating the partner
            updatePartner();
          }
        });
      } else {
        // Referral ID not being updated, proceed with updating the partner
        updatePartner();
      }
      
      function updatePartner() {
        // Build update query dynamically to include all provided fields
        const allPossibleFields = [
          'name', 'email', 'phone', 'address', 
          'company_name', 'company_type', 'gst', 'aadhaar', 'pan', 'company_pan', 'company_gst',
          'bank_name', 'account_number', 'ifsc', 'branch', 
          'registered_office', 'branch_office', 'partner_reference_number', 'status', 'college_commissions',
          'referral_id'
        ];
        
        const updateFields = [];
        const params = [];
        
        // Add each field to the update query if it's provided in the request body
        allPossibleFields.forEach(field => {
          if (req.body[field] !== undefined) {
            updateFields.push(`${field} = ?`);
            
            // Special handling for college_commissions to stringify JSON
            if (field === 'college_commissions') {
              params.push(JSON.stringify(req.body[field]));
            } else {
              params.push(req.body[field]);
            }
          }
        });
        
        // Add password to update if it was provided
        if (newPassword) {
          updateFields.push('password = ?');
          params.push(hashedPassword);
        }
        
        // If no fields to update, return error
        if (updateFields.length === 0) {
          return res.status(400).json({ success: false, message: 'No fields to update' });
        }
        
        const updateSql = `UPDATE partners SET ${updateFields.join(', ')} WHERE id = ?`;
        params.push(partnerId);
        
        db.query(updateSql, params, (updateErr) => {
          if (updateErr) {
            console.error('Database error:', updateErr);
            return res.status(500).json({ success: false, message: 'Failed to update partner' });
          }

          // If referral_id was updated, also update the referrals table if needed
          if (referral_id && referral_id !== existingPartner.referral_id) {
            // Update the referral in the referrals table if it exists
            const updateReferralSql = 'UPDATE referrals SET email = ? WHERE referral_id = ?';
            db.query(updateReferralSql, [email, referral_id], (referralErr) => {
              if (referralErr) {
                console.error('Error updating referrals table:', referralErr);
                // Not critical, so we continue
              }
            });
          }

          res.json({
            success: true,
            message: 'Partner updated successfully',
            updatedFields: updateFields.map(field => field.split(' = ')[0])
          });
        });
      }
    }
  });
});



router.post('/validate-password', (req, res) => {
  const { password } = req.body;
  
  if (!password) {
    return res.status(400).json({ 
      success: false, 
      message: 'Password is required' 
    });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ 
      success: false, 
      message: 'Password must be at least 6 characters long' 
    });
  }
  
  res.json({ 
    success: true, 
    message: 'Password is valid' 
  });
});



router.post('/check-referral-id-unique', (req, res) => {
  const { referralId, partnerId } = req.body;
  
  if (!referralId) {
    return res.status(400).json({ success: false, message: 'Referral ID is required' });
  }
  
  let sql = 'SELECT id FROM partners WHERE referral_id = ?';
  let params = [referralId];
  
  // If updating, exclude current partner from the check
  if (partnerId) {
    sql += ' AND id != ?';
    params.push(partnerId);
  }
  
  db.query(sql, params, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    res.json({ 
      success: true, 
      unique: results.length === 0,
      message: results.length > 0 ? 'Referral ID already exists' : 'Referral ID is available'
    });
  });
});


// Check if a field value is duplicate (excluding current partner)
router.post('/check-field-duplicate', verifyToken, (req, res) => {
  const { field, value, excludeId } = req.body;
  
  if (!field || !value) {
    return res.status(400).json({ success: false, message: 'Field and value are required' });
  }
  
  let dbField;
  if (field === 'email') dbField = 'email';
  else if (field === 'phone') dbField = 'phone';
  else if (field === 'gst') dbField = 'gst';
  else if (field === 'pan') dbField = 'pan';
  else if (field === 'aadhaar') dbField = 'aadhaar';
  else if (field === 'accountNumber') dbField = 'account_number';
  else {
    return res.status(400).json({ success: false, message: 'Invalid field' });
  }
  
  let sql = `SELECT id FROM partners WHERE ${dbField} = ?`;
  let params = [value];
  
  // Exclude current partner from the check
  if (excludeId) {
    sql += ' AND id != ?';
    params.push(excludeId);
  }
  
  db.query(sql, params, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    res.json({ 
      success: true, 
      unique: results.length === 0 
    });
  });
});

  // Update partner status endpoint
  router.put('/:id/status', verifyToken, (req, res) => {
    const partnerId = req.params.id;
    const { status } = req.body;
    
    // Validate status value
    if (!['Active', 'Hold', 'Blocked'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid status value. Must be Active, Hold, or Blocked' 
      });
    }
    
    // Update partner status
    const sql = 'UPDATE partners SET status = ? WHERE id = ?';
    db.query(sql, [status, partnerId], (err) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      res.json({ 
        success: true, 
        message: 'Partner status updated successfully'
      });
    });
  });

  router.get('/status', verifyToken, (req, res) => {
  const partnerId = req.user.id;
  
  const sql = 'SELECT status FROM partners WHERE id = ?';
  
  db.query(sql, [partnerId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }
    
    res.json({
      success: true,
      status: results[0].status
    });
  });
});

  // Generate temporary token for partner (admin only)
  router.post('/:id/temp-token', verifyToken, (req, res) => {
    const partnerId = req.params.id;

    // Check if the partner exists
    const sql = 'SELECT * FROM partners WHERE id = ?';
    db.query(sql, [partnerId], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ success: false, message: 'Partner not found' });
      }

      const partner = results[0];

      // Create a JWT token for the partner with a short expiration time
      const token = jwt.sign(
        { id: partner.id, email: partner.email, role: 'partner' },
        process.env.JWT_SECRET || 'your_jwt_secret',
        { expiresIn: '24h' } // Token expires in 5 minutes
      );

      res.json({
        success: true,
        token
      });
    });
  });

  // Get all payments with partner information
  router.get('/payments', verifyToken, (req, res) => {
    console.log('Fetching payments for user:', req.user.id, 'Role:', req.user.role || 'partner');
    
    // Check if user is admin or partner
    const isAdmin = req.user.role === 'superadmin' || req.user.role === 'admin';
    
    let sql;
    let params;
    
    if (isAdmin) {
      // Admin can see all payments
      sql = `
        SELECT p.*, pa.name as partner_name, pa.email as partner_email, pa.referral_id as partner_referral_id 
        FROM payments p 
        LEFT JOIN partners pa ON p.partner_id = pa.id 
        ORDER BY p.date DESC
      `;
      params = [];
    } else {
      // Partners can only see their own payments
      sql = `
        SELECT p.*, pa.name as partner_name, pa.email as partner_email, pa.referral_id as partner_referral_id 
        FROM payments p 
        LEFT JOIN partners pa ON p.partner_id = pa.id 
        WHERE p.partner_id = ?
        ORDER BY p.date DESC
      `;
      params = [req.user.id];
    }
    
    db.query(sql, params, (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      console.log('Payments found:', results.length);
      res.json({ success: true, payments: results });
    });
  });

  // Add a new payment with partner information
  router.post('/payments', verifyToken, (req, res) => {
    const { 
      transactionId, 
      accountName, 
      month, 
      method, 
      amount, 
      paidAmount,
      status, 
      date,
      partnerId,
      partnerEmail,
      partnerReferralId
    } = req.body;
    
    const sql = `
      INSERT INTO payments 
      (transaction_id, account_name, month, method, amount, paid_amount, status, date, partner_id, partner_email, partner_referral_id) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
      transactionId, 
      accountName, 
      month, 
      method, 
      amount, 
      paidAmount,
      status, 
      date,
      partnerId,
      partnerEmail,
      partnerReferralId
    ];
    
    db.query(sql, params, (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      res.json({ 
        success: true, 
        message: 'Payment added successfully',
        paymentId: result.insertId 
      });
    });
  });

  // Update a payment with partner information
  router.put('/payments/:id', verifyToken, (req, res) => {
    const paymentId = req.params.id;
    const { 
      transactionId, 
      accountName, 
      month, 
      method, 
      amount, 
      paidAmount,
      status, 
      date,
      partnerId,
      partnerEmail,
      partnerReferralId
    } = req.body;
    
    const sql = `
      UPDATE payments 
      SET transaction_id = ?, account_name = ?, month = ?, method = ?, 
          amount = ?, paid_amount = ?, status = ?, date = ?, partner_id = ?, partner_email = ?, partner_referral_id = ?
      WHERE id = ?
    `;
    
    const params = [
      transactionId, 
      accountName, 
      month, 
      method, 
      amount, 
      paidAmount,
      status, 
      date,
      partnerId,
      partnerEmail,
      partnerReferralId,
      paymentId
    ];
    
    db.query(sql, params, (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      res.json({ 
        success: true, 
        message: 'Payment updated successfully'
      });
    });
  });

  // Add this endpoint for partner existence check
  router.get('/:id', (req, res) => {
    const partnerId = req.params.id;
    const sql = 'SELECT id FROM partners WHERE id = ?';
    db.query(sql, [partnerId], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      if (results.length === 0) {
        return res.status(404).json({ success: false, message: 'Partner not found' });
      }
      res.json({ success: true, id: partnerId });
    });
  });

  // Updated forgot-password endpoint
  router.post('/forgot-password', (req, res) => {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    // First, check if the email exists in the partners table
    const checkSql = 'SELECT id FROM partners WHERE email = ?';
    db.query(checkSql, [email], (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      // If email doesn't exist in partners table, return error
      if (results.length === 0) {
        return res.status(404).json({ 
          success: false, 
          message: 'Email not found in our database' 
        });
      }
      
      // Email exists, proceed to generate and send reset code
      // Generate a random 6-digit reset code
      const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Store the reset code with expiration (e.g., 15 minutes)
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      
      // Save to database
      const insertSql = 'INSERT INTO partner_password_resets (email, code, expires_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE code = ?, expires_at = ?';
      db.query(insertSql, [email, resetCode, expiresAt, resetCode, expiresAt], (err) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        // Send email with reset code
        const transporter = createTransporter();
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: email,
          subject: 'Partner Password Reset',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h2 style="color: #0d6efd;">Partner Password Reset</h2>
              <p>You have requested to reset your password. Please use the verification code below:</p>
              <div style="text-align: center; margin: 30px 0;">
                <span style="background-color: #0d6efd; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 18px;">${resetCode}</span>
              </div>
              <p><strong>Note:</strong> This code will expire in 15 minutes.</p>
              <p>If you did not request this, please ignore this email.</p>
              <p>Thank you,<br>The Team</p>
            </div>
          `
        };

        transporter.sendMail(mailOptions, (error) => {
          if (error) {
            console.error('Error sending reset email:', error);
            return res.status(500).json({ success: false, message: 'Failed to send reset email' });
          }
          
          res.json({ 
            success: true, 
            message: 'Reset code sent successfully'
          });
        });
      });
    });
  });

  // Reset password endpoint
  router.post('/reset-password', async (req, res) => {
    const { email, code, password } = req.body;
    
    if (!email || !code || !password) {
      return res.status(400).json({ success: false, message: 'Email, code, and password are required' });
    }

    // Verify reset code
    const sql = 'SELECT * FROM partner_password_resets WHERE email = ? AND code = ? AND expires_at > NOW()';
    db.query(sql, [email, code], async (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      if (results.length === 0) {
        return res.status(400).json({ success: false, message: 'Invalid or expired reset code' });
      }
      
      try {
        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // Update partner password
        const updateSql = 'UPDATE partners SET password = ? WHERE email = ?';
        db.query(updateSql, [hashedPassword, email], (updateErr) => {
          if (updateErr) {
            console.error('Database error updating password:', updateErr);
            return res.status(500).json({ success: false, message: 'Failed to update password' });
          }
          
          // Delete the reset code
          const deleteSql = 'DELETE FROM partner_password_resets WHERE email = ?';
          db.query(deleteSql, [email], (deleteErr) => {
            if (deleteErr) {
              console.error('Database error deleting reset code:', deleteErr);
              // Not critical, so we continue
            }
            
            res.json({ 
              success: true, 
              message: 'Password reset successfully'
            });
          });
        });
      } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
      }
    });
  });

  return router;
};