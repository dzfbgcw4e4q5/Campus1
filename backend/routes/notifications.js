const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');



module.exports = (db) => {
  const router = express.Router();
  
  // Create tables from first file
  db.query(`
    CREATE TABLE IF NOT EXISTS admin_notifications (
      id INT PRIMARY KEY AUTO_INCREMENT,
      subject VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      sender VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status ENUM('sent', 'draft') DEFAULT 'sent'
    )
  `);
  
  db.query(`
    CREATE TABLE IF NOT EXISTS admin_notification_recipient (
      id INT PRIMARY KEY AUTO_INCREMENT,
      notification_id INT NOT NULL,
      recipient_email VARCHAR(255) NOT NULL,
      recipient_name VARCHAR(255),
      status ENUM('pending', 'sent', 'failed') DEFAULT 'pending',
      sent_at TIMESTAMP NULL,
      error_message VARCHAR(255),
      FOREIGN KEY (notification_id) REFERENCES admin_notifications(id) ON DELETE CASCADE
    )
  `);
  
  // Create table from second file
  db.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INT PRIMARY KEY AUTO_INCREMENT,
      subject VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      universities JSON,
      recipients JSON,
      status ENUM('sent', 'draft') DEFAULT 'sent',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create table for all notifications (universities and partners)
  db.query(`
    CREATE TABLE IF NOT EXISTS all_notifications (
      id INT PRIMARY KEY AUTO_INCREMENT,
      subject VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      recipient_type ENUM('university', 'partner') NOT NULL,
      recipient_id INT NOT NULL,
      recipient_email VARCHAR(255) NOT NULL,
      status ENUM('sent', 'failed') DEFAULT 'sent',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create table for partner-to-partner notifications
  db.query(`
    CREATE TABLE IF NOT EXISTS partner_notifications (
      id INT PRIMARY KEY AUTO_INCREMENT,
      sender_id INT NOT NULL,
      subject VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      recipients JSON,
      status ENUM('sent', 'draft') DEFAULT 'sent',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_id) REFERENCES partners(id)
    )
  `);

  // ===== ROUTES FROM FIRST FILE =====
  
  // GET /api/enroll - list all enroll records
  router.get('/enroll', (req, res) => {
    const sql = 'SELECT * FROM enroll ORDER BY id ASC';
    db.query(sql, (err, rows) => {
      if (err) {
        console.error('Fetch error:', err);
        return res.status(500).json({ msg: 'Server error', code: err.code, detail: err.sqlMessage || String(err) });
      }
      res.json(rows);
    });
  });

  // POST /api/send-user-notification - send notification to admin or student and store in admin_notifications
  router.post('/send-user-notification', async (req, res) => {
    const { recipients, subject, message, sender, toType } = req.body;
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0 || !subject || !message || !sender) {
      return res.status(400).json({ msg: 'recipients, subject, message, sender required' });
    }
    try {
      // Determine status: if admin is sending to student, use 'sent', else 'received'
      let status = 'received';
      if (toType === 'student') {
        status = 'sent';
      }
      // Fallback: if sender contains 'admin' (case-insensitive), treat as admin
      if (!toType && typeof sender === 'string' && sender.toLowerCase().includes('admin')) {
        status = 'sent';
      }

      const notificationSql = `
        INSERT INTO admin_notifications (subject, body, sender, status)
        VALUES (?, ?, ?, ?)
      `;
      const notificationResult = await new Promise((resolve, reject) => {
        db.query(notificationSql, [subject, message, sender, status], (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });
    });
    
    const notificationId = notificationResult.insertId;

      // 2. Create admin_notification_recipients records
      const recipientPromises = recipients.map(recipient => {
        return new Promise((resolve, reject) => {
          const recipientSql = `
            INSERT INTO admin_notification_recipients 
            (notification_id, recipient_email, recipient_name, status)
            VALUES (?, ?, ?, 'pending')
          `;
          db.query(recipientSql, [notificationId, recipient.email, recipient.name], (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      });
    });

    await Promise.all(recipientPromises);
    
    console.log('All recipient records created successfully');

    // Send emails in background
    sendAdminEmailsInBackground(db, notificationId, recipients, subject, message);

    res.json({
      msg: 'Notification sent and stored successfully',
      notificationId,
      totalRecipients: recipients.length,
      recipientType: toType || 'student'
    });

  } catch (error) {
    console.error('Error in send-user-notification:', error);
    
    res.status(500).json({ 
      msg: 'Server error: ' + error.message,
      code: error.code 
    });
  }
});

  // GET /api/admin-notifications - fetch all sent admin notifications
  router.get('/admin-notifications', (req, res) => {
    // Support ?all=1 to fetch all statuses
    const showAll = req.query.all === '1' || req.query.all === 'true';
    const whereClause = showAll ? '1' : "n.status = 'sent'";
    const sql = `
      SELECT n.*, 
             COUNT(nr.id) as total_recipient,
             COUNT(CASE WHEN nr.status = 'sent' THEN 1 END) as sent_count,
             COUNT(CASE WHEN nr.status = 'failed' THEN 1 END) as failed_count
      FROM admin_notifications n
      LEFT JOIN admin_notification_recipient nr ON n.id = nr.notification_id
      WHERE ${whereClause}
      GROUP BY n.id
      ORDER BY n.created_at DESC
    `;
    
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching notifications:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(results);
    });
  });

  // Test email configuration
  router.post('/test-email', async (req, res) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(500).json({ msg: 'Email credentials not configured' });
    }
    
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
      
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_USER,
        subject: 'Test Email',
        html: '<p>This is a test email from the notification system.</p>',
      };
      
      await transporter.sendMail(mailOptions);
      res.json({ msg: 'Test email sent successfully' });
    } catch (error) {
      console.error('Error sending test email:', error);
      res.status(500).json({ msg: 'Failed to send test email' });
    }
  });

  // Test route
  router.get('/test', (req, res) => {
    res.json({ msg: 'API is working correctly' });
  });

  // ===== ROUTES FROM SECOND FILE =====

  // GET /notifications/universities - fetch universities from programs table
  router.get('/notifications/universities', (req, res) => {
    console.log('Fetching universities from programs table...');
    
    const sql = 'SELECT DISTINCT university_name FROM programs WHERE university_name IS NOT NULL ORDER BY university_name';
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching universities:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      console.log('Found universities:', results.length);
      
      const universities = results.map(row => ({
        value: row.university_name,
        label: row.university_name
      }));
      res.json(universities);
    });
  });

  // GET /notifications - fetch all sent notifications
  router.get('/notifications', (req, res) => {
    const { status, university } = req.query;
    let sql = `
      SELECT id, subject, body, universities, recipients, status, created_at
      FROM notifications
    `;
    const params = [];

    // Apply filters if provided
    const conditions = [];
    if (status && status !== 'all') {
      conditions.push(`status = ?`);
      params.push(status);
    }
    if (university) {
      conditions.push(`JSON_CONTAINS(universities, ?)`);
      // JSON_CONTAINS expects a JSON string value like '"VALUE"'
      params.push(`"${university}"`);
    }
    if (conditions.length > 0) {
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }
    sql += ` ORDER BY created_at DESC`;

    db.query(sql, params, (err, results) => {
      if (err) {
        console.error('Error fetching notifications:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(results);
    });
  });



  // POST /notifications/send - send notification to institutes
  router.post('/notifications/send', async (req, res) => {
    const { universities, subject, body } = req.body;
    
    if (!universities || !subject || !body) {
      return res.status(400).json({ msg: 'Universities, subject, and body are required' });
    }
    
    try {
      // 1. Get institute details for selected universities
      const instituteSql = `
        SELECT DISTINCT email, university_name, colg_id, university_logo 
        FROM programs 
        WHERE university_name IN (?) AND email IS NOT NULL AND email != ''
      `;
      
      const institutes = await new Promise((resolve, reject) => {
        db.query(instituteSql, [universities], (err, results) => {
          if (err) reject(err);
          else resolve(results);
        });
      });
      
      if (institutes.length === 0) {
        return res.status(400).json({ msg: 'No valid email addresses found for the selected universities' });
      }
      
      // 2. Prepare recipient data and send emails in the background
      const recipients = [];
      const emailPromises = institutes.map(async (institute) => {
        const recipient = {
          name: institute.university_name,
          email: institute.email,
          status: 'pending',
          sent_at: null,
          error: null
        };
        
        try {
          if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            const transporter = nodemailer.createTransport({
              service: 'gmail',
              auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
              },
            });
            
            // Prepare email with inline logo
            const mailOptions = {
              from: process.env.EMAIL_USER,
              to: institute.email,
              subject: subject,
              html: `
                <h2>${subject}</h2>
                <p>${body.replace(/\n/g, '<br>')}</p>
                <hr>
                <p><strong>Institute:</strong> ${institute.university_name}</p>
                ${institute.colg_id ? `<p><strong>College ID:</strong> ${institute.colg_id}</p>` : ''}
                ${institute.university_logo ? `
                  <img src="cid:university_logo_${institute.university_name.replace(/[^a-zA-Z0-9]/g, '_')}" alt="University Logo" style="max-width: 200px; height: auto;" />
                ` : ''}
              `,
              attachments: []
            };
            
            // Add logo as attachment with CID if it exists
            if (institute.university_logo) {
              const logoBuffer = Buffer.from(institute.university_logo);
              console.log(`Logo data length for ${institute.university_name}: ${logoBuffer.length} bytes`);
              mailOptions.attachments.push({
                filename: 'university_logo.png',
                content: logoBuffer,
                cid: `university_logo_${institute.university_name.replace(/[^a-zA-Z0-9]/g, '_')}`,
                encoding: 'base64'
              });
            }
            
            await transporter.sendMail(mailOptions);
            recipient.status = 'sent';
            recipient.sent_at = new Date().toISOString();
          } else {
            console.log(`Skipping email to ${institute.email} (credentials not configured)`);
            recipient.status = 'sent'; // Mark as sent for demo
            recipient.sent_at = new Date().toISOString();
          }
        } catch (error) {
          console.error(`Failed to send email to ${institute.email}:`, error);
          recipient.status = 'failed';
          recipient.error = error.message.substring(0, 255);
        }
        
        recipients.push(recipient);
      });
      
      await Promise.all(emailPromises);
      
      // 3. Create notification record with recipient statuses
      const notificationSql = `
        INSERT INTO notifications (subject, body, universities, recipients, status)
        VALUES (?, ?, ?, ?, 'sent')
      `;
      
      const notificationParams = [
        subject,
        body,
        JSON.stringify(universities),
        JSON.stringify(recipients)
      ];
      
      const notificationResult = await new Promise((resolve, reject) => {
        db.query(notificationSql, notificationParams, (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });
      
      res.json({ 
        msg: 'Notification processed successfully', 
        notificationId: notificationResult.insertId,
        totalRecipients: institutes.length 
      });
    } catch (error) {
      console.error('Error sending notification:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });

// GET /api/all-notifications - fetch all notifications (universities and partners)
router.get('/all-notifications', (req, res) => {
  const { type } = req.query;
  
  console.log('Fetching notifications with type:', type);
  
  const fetchUniversityNotifications = new Promise((resolve, reject) => {
    let sql = `SELECT id, subject, body, status, created_at, universities, recipients FROM notifications WHERE 1=1`;
    const params = [];
    
    if (type && type !== 'all') {
      if (type === 'university') {
        // Only fetch university notifications
        sql += ` AND status = ?`;
        params.push('sent');
      } else if (type === 'partner') {
        // Don't fetch university notifications when filtering for partners
        resolve([]);
        return;
      }
    }
    
    sql += ` ORDER BY created_at DESC`;
    
    db.query(sql, params, (err, results) => {
      if (err) {
        reject(err);
      } else {
        console.log(`Found ${results.length} university notifications`);
        // Transform university notifications to common format
        const transformed = results.map(row => ({
          id: `uni_${row.id}`, // Prefix to avoid ID conflicts
          subject: row.subject,
          body: row.body,
          type: 'university',
          email: null,
          status: row.status,
          created_at: row.created_at,
          universities: row.universities,
          recipients: row.recipients
        }));
        resolve(transformed);
      }
    });
  });

  const fetchPartnerNotifications = new Promise((resolve, reject) => {
    let sql = `SELECT id, subject, body, recipient_type, recipient_email, status, created_at FROM all_notifications WHERE recipient_type = 'partner'`;
    const params = [];
    
    if (type && type !== 'all') {
      if (type === 'partner') {
        sql += ` AND status = ?`;
        params.push('sent');
      } else if (type === 'university') {
        // Don't fetch partner notifications when filtering for universities
        resolve([]);
        return;
      }
    }
    
    sql += ` ORDER BY created_at DESC`;
    
    db.query(sql, params, (err, results) => {
      if (err) {
        reject(err);
      } else {
        console.log(`Found ${results.length} partner notifications`);
        // Transform partner notifications to common format
        const transformed = results.map(row => ({
          id: `partner_${row.id}`, // Prefix to avoid ID conflicts
          subject: row.subject,
          body: row.body,
          type: row.recipient_type,
          email: row.recipient_email,
          status: row.status,
          created_at: row.created_at,
          universities: null,
          recipients: null
        }));
        resolve(transformed);
      }
    });
  });

  Promise.all([fetchUniversityNotifications, fetchPartnerNotifications])
    .then(([universityNotifs, partnerNotifs]) => {
      // Combine and sort by date
      const allNotifications = [...universityNotifs, ...partnerNotifs]
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
      console.log(`Total notifications to return: ${allNotifications.length}`);
      res.json(allNotifications);
    })
    .catch(error => {
      console.error('Error fetching all notifications:', error);
      res.status(500).json({ msg: 'Server error' });
    });
});
  // ===== PARTNER NOTIFICATION ENDPOINTS =====

  // GET /api/partners - fetch all partners for select dropdown
  router.get('/partnersnotifications', (req, res) => {
    const sql = 'SELECT id, name, email FROM partners ORDER BY name';
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching partners:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      // Ensure results is an array and format for react-select
      const partners = Array.isArray(results) ? results.map(row => ({
        value: row.id,
        label: row.name,
        email: row.email
      })) : [];
      
      res.json(partners);
    });
  });

  // POST /api/partner-notifications/send - send notification to partners
  router.post('/partner-notifications/send', async (req, res) => {
    const { partners, subject, body } = req.body;
    
    if (!partners || !Array.isArray(partners) || partners.length === 0 || !subject || !body) {
      return res.status(400).json({ msg: 'Partners, subject, and body are required' });
    }
    
    try {
      // Get partner details for selected partners
      const partnerIds = partners.map(p => p.value);
      const sql = 'SELECT id, name, email FROM partners WHERE id IN (?)';
      const selectedPartners = await new Promise((resolve, reject) => {
        db.query(sql, [partnerIds], (err, results) => {
          if (err) reject(err);
          else resolve(results);
        });
      });
      
      if (selectedPartners.length === 0) {
        return res.status(400).json({ msg: 'No valid partners found' });
      }
      
      // Send emails and store notifications
      const results = [];
      for (const partner of selectedPartners) {
        let status = 'sent';
        
        // Send email if configured
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
          try {
            const transporter = nodemailer.createTransport({
              service: 'gmail',
              auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
              },
            });
            
            const mailOptions = {
              from: process.env.EMAIL_USER,
              to: partner.email,
              subject: subject,
              html: `
                <h2>${subject}</h2>
                <p>${body.replace(/\n/g, '<br>')}</p>
                <hr>
                <p><strong>Partner:</strong> ${partner.name}</p>
              `
            };
            
            await transporter.sendMail(mailOptions);
          } catch (error) {
            console.error(`Failed to send email to ${partner.email}:`, error);
            status = 'failed';
          }
        } else {
          console.log(`Skipping email to ${partner.email} (credentials not configured)`);
        }
        
        // Store in all_notifications table
        const insertSql = `
          INSERT INTO all_notifications (subject, body, recipient_type, recipient_id, recipient_email, status)
          VALUES (?, ?, 'partner', ?, ?, ?)
        `;
        await new Promise((resolve, reject) => {
          db.query(insertSql, [subject, body, partner.id, partner.email, status], (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
        
        results.push({
          partnerId: partner.id,
          email: partner.email,
          status
        });
      }
       
      res.json({
        msg: 'Notifications sent to partners',
        totalRecipients: selectedPartners.length,
        results
      });
    } catch (error) {
      console.error('Error sending partner notifications:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // GET /api/partner-notifications - fetch notifications for a specific partner
  router.get('/partner-notifications', (req, res) => {
    const partnerId = req.query.partnerId;
    if (!partnerId) return res.status(400).json({ msg: 'Partner ID is required' });

    const sql = `
      SELECT id, subject, body, status, created_at
      FROM all_notifications
      WHERE recipient_type = 'partner' AND recipient_id = ?
      ORDER BY created_at DESC
    `;

    db.query(sql, [partnerId], (err, results) => {
      if (err) {
        console.error('Error fetching partner notifications:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(results);
    });
  });

  // POST /api/partner-notifications/send-partner - partner sends notification to all partners
  router.post('/partner-notifications/send-partner', async (req, res) => {
    const { sender_id, subject, body } = req.body;

    if (!sender_id || !subject || !body) {
      return res.status(400).json({ msg: 'sender_id, subject, and body are required' });
    }

    try {
      // Get all partners
      const partnersSql = 'SELECT id FROM partners ORDER BY id';
      const allPartners = await new Promise((resolve, reject) => {
        db.query(partnersSql, (err, results) => {
          if (err) reject(err);
          else resolve(results);
        });
      });

      const recipientIds = allPartners.map(p => p.id);

      // Insert into partner_notifications
      const sql = `
        INSERT INTO partner_notifications (sender_id, subject, body, recipients, status)
        VALUES (?, ?, ?, ?, 'sent')
      `;

      const result = await new Promise((resolve, reject) => {
        db.query(sql, [sender_id, subject, body, JSON.stringify(recipientIds)], (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });

      // Fetch sender name
      const senderSql = 'SELECT name FROM partners WHERE id = ?';
      const senderResult = await new Promise((resolve, reject) => {
        db.query(senderSql, [sender_id], (err, results) => {
          if (err) reject(err);
          else resolve(results);
        });
      });
      const senderName = senderResult.length > 0 ? senderResult[0].name : 'Unknown Partner';

      // Send notification email to ALL superadmins after successfully storing data
      if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        try {
          // Fetch ALL superadmin emails from database (removed LIMIT 1)
          const superadminSql = 'SELECT email FROM superadmin';
          const superadminResults = await new Promise((resolve, reject) => {
            db.query(superadminSql, (err, results) => {
              if (err) reject(err);
              else resolve(results);
            });
          });

          if (superadminResults.length > 0) {
            const transporter = nodemailer.createTransport({
              service: 'gmail',
              auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
              },
            });

            const mailOptionsBase = {
              from: `${senderName} <${process.env.EMAIL_USER}>`,
              subject: `Partner Notification: ${subject}`,
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #ffffff;">
                  <h2 style="color: #1a73e8; margin-bottom: 10px;">${subject}</h2>
                  <p style="color: #5f6368; line-height: 1.5; margin-bottom: 20px;">${body.replace(/\n/g, '<br>')}</p>
                  <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;">
                  <p style="font-size: 14px; color: #5f6368;">
                    <strong>Sender:</strong> ${senderName}<br>
        
                  </p>
                  <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;">
                  <div style="font-size: 12px; color: #666; text-align: center;">
                    <p><strong>Eddzy Company</strong></p>
                    <p>Website: <a href="https://www.eddzy.com" style="color: #1a73e8;">www.eddzy.com</a></p>
                    <p>Email: <a href="mailto:eddzy@gmail.com" style="color: #1a73e8;">eddzy@gmail.com</a></p>
                    <p>Phone: +1 (123) 456-7890</p>
                    <p>Address: 123 Eddzy Street, City, State, ZIP Code</p>
                  </div>
                </div>
              `
            };

            // Send email to each superadmin
            const emailPromises = superadminResults.map(async (superadmin) => {
              const mailOptions = { ...mailOptionsBase, to: superadmin.email };
              await transporter.sendMail(mailOptions);
              console.log(`Email sent to superadmin ${superadmin.email} successfully`);
            });

            await Promise.all(emailPromises);
          } else {
            console.log('No superadmin emails found in database. Skipping email sending to superadmins.');
          }
        } catch (error) {
          console.error('Error sending emails to superadmins:', error);
        }
      } else {
        console.log('Email credentials not configured. Skipping email sending to superadmins.');
      }

      res.json({ msg: 'Notification sent successfully', notificationId: result.insertId, totalRecipients: recipientIds.length });
    } catch (error) {
      console.error('Error sending partner notification:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // ===== USER NOTIFICATIONS TABLE AND ROUTES =====

  // Create user_notifications table if not exists
  db.query(`
    CREATE TABLE IF NOT EXISTS user_notifications (
      id INT PRIMARY KEY AUTO_INCREMENT,
      recipient_email VARCHAR(255) NOT NULL,
      recipient_name VARCHAR(255),
      subject VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      sender VARCHAR(255) NOT NULL,
      status ENUM('sent', 'unread', 'read') DEFAULT 'unread',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // GET /api/user-notifications?email=... - fetch notifications for a user
  router.get('/user-notifications', (req, res) => {
    const email = req.query.email;
    if (!email) return res.status(400).json({ msg: 'Email is required' });
    db.query(
      'SELECT id, subject, body, sender, status, created_at FROM user_notifications WHERE recipient_email = ? ORDER BY created_at DESC',
      [email],
      (err, rows) => {
        if (err) {
          console.error('Error fetching user notifications:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        res.json(rows);
      }
    );
  });

  // POST /api/user-notifications/send - admin sends notification to users
  router.post('/user-notifications/send', async (req, res) => {
    const { recipients, subject, body, sender } = req.body;
    if (!recipients || !Array.isArray(recipient) || recipients.length === 0 || !subject || !body || !sender) {
      return res.status(400).json({ msg: 'recipients, subject, body, sender required' });
    }
    try {
      // Insert notifications for each recipient
      const values = recipients.map(r => [r.email, r.name || '', subject, body, sender]);
      db.query(
        'INSERT INTO user_notifications (recipient_email, recipient_name, subject, body, sender) VALUES ?',
        [values],
        (err, result) => {
          if (err) {
            console.error('Error inserting user notifications:', err);
            return res.status(500).json({ msg: 'Server error' });
          }
          res.json({ msg: 'Notifications sent', count: result.affectedRows });
        }
      );
    } catch (e) {
      console.error('Error in user-notifications/send:', e);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  // GET /api/admin-notifications/user?email=... - fetch admin notifications for a user
  router.get('/admin-notifications/user', (req, res) => {
    const email = req.query.email;
    if (!email) return res.status(400).json({ msg: 'Email is required' });
    // Join admin_notification_recipient and admin_notifications
    const sql = `
      SELECT 
        nr.id,
        n.subject,
        n.body,
        n.sender,
        n.created_at,
        nr.status,
        nr.sent_at
      FROM admin_notification_recipient nr
      INNER JOIN admin_notifications n ON nr.notification_id = n.id
      WHERE nr.recipient_email = ?
      ORDER BY n.created_at DESC
    `;
    db.query(sql, [email], (err, rows) => {
      if (err) {
        console.error('Error fetching user admin notifications:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(rows);
    });
  });

  return router;
};

// GET /api/superadmin-emails - fetch all superadmin emails
// Background email sending function for admin notifications
async function sendAdminEmailsInBackground(db, notificationId, recipients, subject, body) {
  console.log(`Starting background email sending for notification ${notificationId}`);
  
  // Only send emails if email credentials are configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('Email credentials not configured. Marking all as sent for demo.');
    
    // Mark all as sent for demo purposes
    recipients.forEach(recipient => {
      db.query(
        'UPDATE admin_notification_recipients SET status = "sent", sent_at = NOW() WHERE notification_id = ? AND recipient_email = ?',
        [notificationId, recipient.email]
      );
    });
    return;
  }
  
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  
  for (const recipient of recipients) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: recipient.email,
        subject: subject,
        html: `
          <h2>${subject}</h2>
          <p>${body.replace(/\n/g, '<br>')}</p>
          <hr>
          <p><strong>Recipient:</strong> ${recipient.name}</p>
        `
      };
      
      await transporter.sendMail(mailOptions);
      
      // Update recipient status to sent
      db.query(
        'UPDATE admin_notification_recipients SET status = "sent", sent_at = NOW() WHERE notification_id = ? AND recipient_email = ?',
        [notificationId, recipient.email]
      );
    } catch (error) {
      console.error(`Failed to send email to ${recipient.email}:`, error);
      
      // Update recipient status to failed
      db.query(
        'UPDATE admin_notification_recipients SET status = "failed", error_message = ? WHERE notification_id = ? AND recipient_email = ?',
        [error.message.substring(0, 255), notificationId, recipient.email]
      );
    
      console.error(`Failed to send email to ${recipient.email}:`, error);
      
      // Update recipient status to failed
      db.query(
        'UPDATE admin_notification_recipients SET status = "failed", error_message = ? WHERE notification_id = ? AND recipient_email = ?',
        [error.message.substring(0, 255), notificationId, recipient.email]
      );
    }
  }
}