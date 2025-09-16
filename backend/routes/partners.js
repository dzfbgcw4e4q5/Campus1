const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');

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
      const registrationLink = `http://localhost:3000/partner-register?referral=${referralId}`;
      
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

  // Partner registration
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
      password 
    } = req.body;
    
    // First, check if the referral link is valid and not expired
    const checkSql = 'SELECT * FROM referrals WHERE referral_id = ? AND expires_at > NOW()';
    db.query(checkSql, [referralId], async (err, results) => {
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
      
      try {
        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // Save partner details to database
        const insertSql = `INSERT INTO partners 
          (name, email, phone, address, city, state, country, zip_code, referral_id, password, created_at) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
          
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
          hashedPassword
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

  return router;
};