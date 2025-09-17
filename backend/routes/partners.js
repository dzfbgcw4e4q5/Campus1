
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
      const registrationLink = `http://localhost:3000/partner/register?referral=${referralId}`;
      
      // Set expiration time (2 hours from now)
      const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
      
      // Save referral ID and email to database with expiration
      const sql = 'INSERT INTO referrals (referral_id, email, expires_at, created_at) VALUES (?, ?, ?, NOW())';
      db.query(sql, [referralId, email, expiresAt], async (err, result) => {
        if (err) {
          console.error(err);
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

  // Partner registration - Updated to handle all fields
  router.post('/register', async (req, res) => {
    const { 
      name, 
      email, 
      phone, 
      address, 
      city, 
      state, 
      country, 
      zipCode, 
      referralId,
      password,
      // New fields
      companyName,
      companyType,
      gst,
      aadhaar,
      pan,
      companyPan,
      companyGst,
      bankName,
      accountNumber,
      ifsc,
      branch,
      contactPerson,
      contactMobile,
      registeredOffice,
      branchOffice,
      commission,
      partnerReferenceNumber
    } = req.body;
    
    // First, check if the referral link is valid and not expired
    const checkSql = 'SELECT * FROM referrals WHERE referral_id = ? AND expires_at > NOW()';
    db.query(checkSql, [referralId], (err, results) => {
      if (err) {
        console.error(err);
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
          console.error(verifyErr);
          return res.status(500).json({ success: false, message: 'Database error' });
        }

        if (verifyResults.length === 0) {
          return res.status(400).json({ success: false, message: 'Email not verified' });
        }
      
        try {
          // Hash the password
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(password, salt);
          
          // Save partner details to database with all fields
          const insertSql = `INSERT INTO partners 
            (name, email, phone, address, city, state, country, zip_code, referral_id, password, 
            company_name, company_type, gst, aadhaar, pan, company_pan, company_gst, bank_name, 
            account_number, ifsc, branch, contact_person, contact_mobile, registered_office, 
            branch_office, commission, partner_reference_number, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
            
          const params = [
            name, 
            email, 
            phone, 
            address, 
            city, 
            state, 
            country, 
            zipCode, 
            referralId,
            hashedPassword,
            companyName,
            companyType,
            gst,
            aadhaar,
            pan,
            companyPan,
            companyGst,
            bankName,
            accountNumber,
            ifsc,
            branch,
            contactPerson,
            contactMobile,
            registeredOffice,
            branchOffice,
            commission,
            partnerReferenceNumber
          ];
          
          db.query(insertSql, params, (err, result) => {
            if (err) {
              console.error(err);
              return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            // Mark the referral as used
            const updateSql = 'UPDATE referrals SET used = 1 WHERE referral_id = ?';
            db.query(updateSql, [referralId], (updateErr) => {
              if (updateErr) {
                console.error(updateErr);
                // Not critical, so we continue
              }
            });
            
            res.json({ success: true, message: 'Partner registered successfully', partnerId: result.insertId });
          });
        } catch (error) {
          console.error(error);
          res.status(500).json({ success: false, message: 'Server error' });
        }
      });
    });
  });

  // Get all partners
  router.get('/', (req, res) => {
    const sql = 'SELECT * FROM partners ORDER BY created_at DESC';
    db.query(sql, (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      res.json({ success: true, partners: results });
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
        console.error(err);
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
    // Find partner by email
    const sql = 'SELECT * FROM partners WHERE email = ?';
    db.query(sql, [email], async (err, results) => {
      if (err) {
        console.error(err);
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
    console.error(error);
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
    // Generate a random 6-digit code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store the verification code with expiration (e.g., 15 minutes)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    
    // Save to database
    const sql = 'INSERT INTO partner_otp_verification (email, code, expires_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE code = ?, expires_at = ?';
    db.query(sql, [email, verificationCode, expiresAt, verificationCode, expiresAt], (err) => {
      if (err) {
        console.error(err);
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
          console.error(error);
          return res.status(500).json({ success: false, message: 'Failed to send verification email' });
        }
        
        res.json({ 
          success: true, 
          message: 'Verification code sent successfully'
        });
      });
    });
  } catch (error) {
    console.error(error);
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
      console.error(err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });
    }
    
    // Mark email as verified
    const updateSql = 'UPDATE partner_otp_verification SET verified = 1 WHERE email = ?';
    db.query(updateSql, [email], (updateErr) => {
      if (updateErr) {
        console.error(updateErr);
        // Not critical, so we continue
      }
      
      res.json({ 
        success: true, 
        message: 'Email verified successfully'
      });
    });
  });
});

// Get partner contact details
  router.get('/contact', verifyToken, (req, res) => {
    const partnerId = req.user.id;
    
    const sql = `
      SELECT email, contact_person, contact_mobile, registered_office, branch_office 
      FROM partners 
      WHERE id = ?
    `;
    
    db.query(sql, [partnerId], (err, results) => {
      if (err) {
        console.error(err);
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
          contactPerson: contactData.contact_person,
          contactMobile: contactData.contact_mobile,
          registeredOffice: contactData.registered_office,
          branchOffice: contactData.branch_office
        }
      });
    });
  });

  // Get partner administration details
  router.get('/administration', verifyToken, (req, res) => {
    const partnerId = req.user.id;
    
    const sql = `
      SELECT company_name, company_type, gst, aadhaar, pan, company_pan, company_gst, 
             bank_name, account_number, ifsc, branch
      FROM partners 
      WHERE id = ?
    `;
    
    db.query(sql, [partnerId], (err, results) => {
      if (err) {
        console.error(err);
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

// In partners.js backend, update the /students endpoint query
router.get('/students', verifyToken, (req, res) => {
  const partnerId = req.user.id;
  
  // Get partner's referral_id
  const getReferralSql = 'SELECT referral_id FROM partners WHERE id = ?';
  db.query(getReferralSql, [partnerId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }
    
    const referralId = results[0].referral_id;
    
    // Get enrolled students referred by this partner, including date_joined
    const studentsSql = `
      SELECT 
        e.id AS id,  -- Use e.id instead of roll_no, as roll_no is not in the schema
        CONCAT(e.fname, ' ', e.lname) AS name,
        e.email,
        p.university_name AS university,
        p.course_name AS course,
        e.course_fees AS amount,
        e.created_at AS date_joined  -- Changed from created_date to created_at to match enroll table
      FROM enroll e
      LEFT JOIN programs p ON p.id = e.course_id
      WHERE e.email IN (
        SELECT s.email FROM students s WHERE s.referral_id = ?
      )
    `;
    
    db.query(studentsSql, [referralId], (err, students) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      res.json({
        success: true,
        students: students.map(student => ({
          ...student,
          amount: student.amount || 0 // Fallback for amount
        }))
      });
    });
  });
});

  // Get partner dashboard data (referral ID and commission)
  router.get('/dashboard', verifyToken, (req, res) => {
    const partnerId = req.user.id;
    
    const sql = `
      SELECT referral_id, commission
      FROM partners 
      WHERE id = ?
    `;
    
    db.query(sql, [partnerId], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ success: false, message: 'Partner not found' });
      }
      
      const dashboardData = results[0];
      
      res.json({
        success: true,
        dashboard: {
          partnerId: dashboardData.referral_id,
          commission: dashboardData.commission
        }
      });
    });
  });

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
        console.error(err);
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
          console.error(updateErr);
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
    console.error(error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});


// Update partner endpoint
router.put('/:id', verifyToken, (req, res) => {
  const partnerId = req.params.id;
  const {
    name,
    email,
    phone,
    referral_id,
    company_name,
    company_type,
    contact_person,
    contact_mobile,
    registered_office,
    branch_office,
    commission,
    partner_reference_number
  } = req.body;

  // First, check if the partner exists
  const checkSql = 'SELECT * FROM partners WHERE id = ?';
  db.query(checkSql, [partnerId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ success: false, message: 'Partner not found' });
    }

    // Update the partner
    const updateSql = `
      UPDATE partners 
      SET name = ?, email = ?, phone = ?, referral_id = ?, 
          company_name = ?, company_type = ?, contact_person = ?, 
          contact_mobile = ?, registered_office = ?, branch_office = ?, 
          commission = ?, partner_reference_number = ?
      WHERE id = ?
    `;
    
    const params = [
      name,
      email,
      phone,
      referral_id,
      company_name,
      company_type,
      contact_person,
      contact_mobile,
      registered_office,
      branch_office,
      commission,
      partner_reference_number,
      partnerId
    ];
    
    db.query(updateSql, params, (updateErr) => {
      if (updateErr) {
        console.error(updateErr);
        return res.status(500).json({ success: false, message: 'Failed to update partner' });
      }

      res.json({
        success: true,
        message: 'Partner updated successfully'
      });
    });
  });
});


// Update the payments routes in your backend

// Get all payments with partner information
router.get('/payments', verifyToken, (req, res) => {
  const sql = `
    SELECT p.*, pa.name as partner_name, pa.email as partner_email, pa.referral_id as partner_referral_id 
    FROM payments p 
    LEFT JOIN partners pa ON p.partner_id = pa.id 
    ORDER BY p.date DESC
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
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
    status, 
    date,
    partnerId,
    partnerEmail,
    partnerReferralId
  } = req.body;
  
  const sql = `
    INSERT INTO payments 
    (transaction_id, account_name, month, method, amount, status, date, partner_id, partner_email, partner_referral_id) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  const params = [
    transactionId, 
    accountName, 
    month, 
    method, 
    amount, 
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
    status, 
    date,
    partnerId,
    partnerEmail,
    partnerReferralId
  } = req.body;
  
  const sql = `
    UPDATE payments 
    SET transaction_id = ?, account_name = ?, month = ?, method = ?, 
        amount = ?, status = ?, date = ?, partner_id = ?, partner_email = ?, partner_referral_id = ?
    WHERE id = ?
  `;
  
  const params = [
    transactionId, 
    accountName, 
    month, 
    method, 
    amount, 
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


// Add this endpoint to update partner status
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
      console.error(err);
      return res.status(500).json({ success: false, message: 'Database error' });
    }
    
    res.json({ 
      success: true, 
      message: 'Partner status updated successfully'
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
      console.error(err);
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
      { expiresIn: '5m' } // Token expires in 5 minutes
    );

    res.json({
      success: true,
      token
    });
  });
});

// Get partner's students
// Get partner's students
router.get('/students', verifyToken, (req, res) => {
  const partnerId = req.user.id;
  
  // Get partner's referral_id
  const getReferralSql = 'SELECT referral_id FROM partners WHERE id = ?';
  db.query(getReferralSql, [partnerId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Database error' });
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
      ORDER BY e.created_at DESC
    `;
    
    db.query(studentsSql, [referralId], (err, students) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Database error' });
      }
      
      // Get partner's commission percentage
      const getCommissionSql = 'SELECT commission FROM partners WHERE id = ?';
      db.query(getCommissionSql, [partnerId], (commissionErr, commissionResults) => {
        if (commissionErr) {
          console.error(commissionErr);
          return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        const commission = commissionResults[0]?.commission || 0;
        
        // Calculate partner amount for each student
        const studentsWithPartnerAmount = students.map(student => {
          const partnerAmount = (student.amount * commission) / 100;
          return {
            ...student,
            partnerAmount: Number(partnerAmount.toFixed(2))
          };
        });
        
        res.json({
          success: true,
          students: studentsWithPartnerAmount,
          commission
        });
      });
    });
  });
});

  return router;
};
