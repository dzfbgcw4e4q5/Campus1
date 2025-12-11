const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');

module.exports = (db) => {
  // Create the updated notifications table
  db.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INT NOT NULL AUTO_INCREMENT,
      
      -- Basic content
      subject VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      
      -- Sender details
      sender_id INT DEFAULT NULL,
      sender_email VARCHAR(255) DEFAULT NULL,
      sender_name VARCHAR(255) DEFAULT NULL,
      -- Replace 'system' with 'superadmin' per request
      sender_type ENUM('superadmin','admin','partner','user') DEFAULT NULL,
      
      -- Recipient details (individual records)
      recipient_id INT DEFAULT NULL,
      recipient_email VARCHAR(255) DEFAULT NULL,
      recipient_name VARCHAR(255) DEFAULT NULL,
      -- Replace 'university' with 'admin' and remove 'all'
      recipient_type ENUM('superadmin','admin','partner','user') DEFAULT NULL,
      
      -- Notification tracking
      status ENUM('sent','draft','failed','pending') DEFAULT 'sent',
      read_status ENUM('read','unread') DEFAULT 'unread',
      error_message VARCHAR(255) DEFAULT NULL,
      sent_at TIMESTAMP NULL DEFAULT NULL,
      created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `);

  // Helper function to get sender details (fetch sender_email for all types)
  async function getSenderDetails(sender) {
    let senderType = 'user';
    let senderId = null;
    let senderEmail = null;
    let senderName = sender;

    console.log(`getSenderDetails called with: ${sender}`);

    // If sender is an email, try to find by email first
    if (sender && sender.includes('@')) {
      console.log(`Sender appears to be an email: ${sender}`);
      senderEmail = sender;
      
      // Check admin table by email
      const adminByEmailSql = 'SELECT id, email, username FROM admin WHERE email = ? LIMIT 1';
      const adminByEmail = await new Promise((resolve) => {
        db.query(adminByEmailSql, [sender], (err, rows) => {
          if (err || !rows || rows.length === 0) {
            console.log(`Admin not found by email: ${sender}`);
            resolve(null);
          } else {
            console.log(`Admin found by email:`, rows[0]);
            resolve(rows[0]);
          }
        });
      });

      if (adminByEmail) {
        senderType = 'admin';
        senderId = adminByEmail.id;
        senderEmail = adminByEmail.email;
        senderName = adminByEmail.username;
        console.log(`Sender identified as admin by email: ${senderName} (${senderEmail})`);
        return { senderId, senderEmail, senderName, senderType };
      }
      
      // Check student table by email
      const studentByEmailSql = 'SELECT id, email, username FROM students WHERE email = ? LIMIT 1';
      const studentByEmail = await new Promise((resolve) => {
        db.query(studentByEmailSql, [sender], (err, rows) => {
          if (err || !rows || rows.length === 0) {
            console.log(`Student not found by email: ${sender}`);
            resolve(null);
          } else {
            console.log(`Student found by email:`, rows[0]);
            resolve(rows[0]);
          }
        });
      });

      if (studentByEmail) {
        senderType = 'user';
        senderId = studentByEmail.id;
        senderEmail = studentByEmail.email;
        senderName = studentByEmail.username;
        console.log(`Sender identified as student by email: ${senderName} (${senderEmail})`);
        return { senderId, senderEmail, senderName, senderType };
      }
    }

    // If sender is a number, try to find by ID
    if (!isNaN(sender) && sender !== '') {
      console.log(`Sender appears to be an ID: ${sender}`);
      senderId = parseInt(sender);
      
      // Check admin table by ID
      const adminByIdSql = 'SELECT id, email, username FROM admin WHERE id = ? LIMIT 1';
      const adminById = await new Promise((resolve) => {
        db.query(adminByIdSql, [senderId], (err, rows) => {
          if (err || !rows || rows.length === 0) {
            console.log(`Admin not found by ID: ${senderId}`);
            resolve(null);
          } else {
            console.log(`Admin found by ID:`, rows[0]);
            resolve(rows[0]);
          }
        });
      });

      if (adminById) {
        senderType = 'admin';
        senderId = adminById.id;
        senderEmail = adminById.email;
        senderName = adminById.username;
        console.log(`Sender identified as admin by ID: ${senderName} (${senderEmail})`);
        return { senderId, senderEmail, senderName, senderType };
      }
      
      // Check student table by ID
      const studentByIdSql = 'SELECT id, email, username FROM students WHERE id = ? LIMIT 1';
      const studentById = await new Promise((resolve) => {
        db.query(studentByIdSql, [senderId], (err, rows) => {
          if (err || !rows || rows.length === 0) {
            console.log(`Student not found by ID: ${senderId}`);
            resolve(null);
          } else {
            console.log(`Student found by ID:`, rows[0]);
            resolve(rows[0]);
          }
        });
      });

      if (studentById) {
        senderType = 'user';
        senderId = studentById.id;
        senderEmail = studentById.email;
        senderName = studentById.username;
        console.log(`Sender identified as student by ID: ${senderName} (${senderEmail})`);
        return { senderId, senderEmail, senderName, senderType };
      }
    }

    // If we get here, try to find by username or name
    console.log(`Trying to find sender by name: ${sender}`);
    
    // Check admin table by username
    const adminCheckSql = 'SELECT id, email, username FROM admin WHERE username = ? OR email = ? LIMIT 1';
    const admin = await new Promise((resolve) => {
      db.query(adminCheckSql, [sender, sender], (err, rows) => {
        if (err || !rows || rows.length === 0) {
          console.log(`Admin not found by username/email: ${sender}`);
          resolve(null);
        } else {
          console.log(`Admin found by username/email:`, rows[0]);
          resolve(rows[0]);
        }
      });
    });

    if (admin) {
      senderType = 'admin';
      senderId = admin.id;
      senderEmail = admin.email;
      senderName = admin.username;
      console.log(`Sender identified as admin: ${senderName} (${senderEmail})`);
      return { senderId, senderEmail, senderName, senderType };
    }

    // Check student table by username
    const studentCheckSql = 'SELECT id, email, username FROM students WHERE username = ? OR email = ? LIMIT 1';
    const student = await new Promise((resolve) => {
      db.query(studentCheckSql, [sender, sender], (err, rows) => {
        if (err || !rows || rows.length === 0) {
          console.log(`Student not found by username/email: ${sender}`);
          resolve(null);
        } else {
          console.log(`Student found by username/email:`, rows[0]);
          resolve(rows[0]);
        }
      });
    });

    if (student) {
      senderType = 'user';
      senderId = student.id;
      senderEmail = student.email;
      senderName = student.username;
      console.log(`Sender identified as student: ${senderName} (${senderEmail})`);
      return { senderId, senderEmail, senderName, senderType };
    }

    // Check partner table by name or email
    const partnerCheckSql = 'SELECT id, email, name FROM partners WHERE name = ? OR email = ? LIMIT 1';
    const partner = await new Promise((resolve) => {
      db.query(partnerCheckSql, [sender, sender], (err, rows) => {
        if (err || !rows || rows.length === 0) {
          console.log(`Partner not found by name/email: ${sender}`);
          resolve(null);
        } else {
          console.log(`Partner found by name/email:`, rows[0]);
          resolve(rows[0]);
        }
      });
    });

    if (partner) {
      senderType = 'partner';
      senderId = partner.id;
      senderEmail = partner.email;
      senderName = partner.name;
      console.log(`Sender identified as partner: ${senderName} (${senderEmail})`);
      return { senderId, senderEmail, senderName, senderType };
    }

    // Check superadmin table by username or email
    const superadminCheckSql = 'SELECT id, email, username FROM superadmin WHERE username = ? OR email = ? LIMIT 1';
    const superadmin = await new Promise((resolve) => {
      db.query(superadminCheckSql, [sender, sender], (err, rows) => {
        if (err || !rows || rows.length === 0) {
          console.log(`Superadmin not found by username/email: ${sender}`);
          resolve(null);
        } else {
          console.log(`Superadmin found by username/email:`, rows[0]);
          resolve(rows[0]);
        }
      });
    });

    if (superadmin) {
      senderType = 'superadmin';
      senderId = superadmin.id;
      senderEmail = superadmin.email;
      senderName = superadmin.username;
      console.log(`Sender identified as superadmin: ${senderName} (${senderEmail})`);
      return { senderId, senderEmail, senderName, senderType };
    }

    // If sender is an email string but not found in any table, use it directly
    if (sender && sender.includes('@')) {
      senderEmail = sender;
      console.log(`Using sender as email: ${senderEmail}`);
      return { senderId, senderEmail, senderName, senderType };
    }

    console.log(`Sender not found in any table, using defaults`);
    return { senderId, senderEmail, senderName, senderType };
  }
  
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
  // Add to your backend notification routes
  router.get('/admin-notifications/user', (req, res) => {
    const email = req.query.email;
    if (!email) return res.status(400).json({ msg: 'Email is required' });

    const sql = `
      SELECT 
        id, subject, body, status, read_status, created_at, sent_at,
        sender_id, sender_email, sender_name, sender_type,
        recipient_id, recipient_email, recipient_name, recipient_type
      FROM notifications 
      WHERE recipient_email = ? 
        AND recipient_type = 'admin'
        AND status = 'sent'
      ORDER BY created_at DESC
    `;

    db.query(sql, [email], (err, rows) => {
      if (err) {
        console.error('Error fetching admin notifications:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(rows);
    });
  });

  // GET /api/admin-notifications/superadmin - fetch notifications sent to superadmins by admins
  router.get('/admin-notifications/superadmin', (req, res) => {
    console.log('Fetching admin -> superadmin notifications...');
    
    const sql = `
      SELECT 
        id, subject, body, status, read_status, created_at, sent_at,
        sender_id, sender_email, sender_name, sender_type,
        recipient_id, recipient_email, recipient_name, recipient_type
      FROM notifications 
      WHERE recipient_type = 'superadmin' 
        AND sender_type = 'admin'
        AND status = 'sent'
      ORDER BY created_at DESC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching admin notifications for superadmin:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      console.log(`Found ${results.length} admin notifications for superadmin`);
      res.json(results);
    });
  });

  router.get('/partner-notifications/superadmin', (req, res) => {
    console.log('Fetching partner -> superadmin notifications...');
    
    const sql = `
      SELECT 
        id, subject, body, status, read_status, created_at, sent_at,
        sender_id, sender_email, sender_name, sender_type,
        recipient_id, recipient_email, recipient_name, recipient_type
      FROM notifications 
      WHERE recipient_type = 'superadmin' 
        AND sender_type = 'partner'
        AND status = 'sent'
      ORDER BY created_at DESC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching partner notifications for superadmin:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      console.log(`Found ${results.length} partner notifications for superadmin:`, results);
      res.json(results);
    });
  });

  // PUT /api/admin-notifications/:id/read-status - update admin notification read status
  router.put('/admin-notifications/:id/read-status', (req, res) => {
    const { id } = req.params;
    const { readStatus } = req.body;
    
    console.log(`Updating admin notification ${id} to status: ${readStatus}`);
    
    // First, check if the notification exists
    db.query(
      'SELECT * FROM notifications WHERE id = ?',
      [id],
      (err, results) => {
        if (err) {
          console.error('Error checking notification existence:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (results.length === 0) {
          console.log(`No notification found with ID: ${id}`);
          return res.status(404).json({ msg: 'Notification not found' });
        }
        
        // Update the read status
        db.query(
          'UPDATE notifications SET read_status = ? WHERE id = ?',
          [readStatus, id],
          (err, result) => {
            if (err) {
              console.error('Error updating notification read status:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            if (result.affectedRows === 0) {
              console.log(`No notification updated with ID: ${id}`);
              return res.status(404).json({ msg: 'Notification not updated' });
            }
            
            console.log(`Successfully updated notification ${id} to status: ${readStatus}`);
            res.json({ 
              msg: 'Read status updated successfully', 
              readStatus: readStatus 
            });
          }
        );
      }
    );
  });

  router.get('/superadmin-emails', (req, res) => {
    console.log('Fetching superadmin emails...');
    
    const sql = 'SELECT id, email, username as name FROM superadmin WHERE email IS NOT NULL AND email != ""';
    
    db.query(sql, (err, results) => {
      if (err) {
        console.error('Error fetching superadmin emails:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      
      console.log(`Found ${results.length} superadmin emails:`, results);
      res.json(results);
    });
  });

  // POST /api/send-user-notification - send notification to admins/users/superadmins
  router.post('/send-user-notification', async (req, res) => {
    console.log('Received send-user-notification request:', req.body);

    const { recipients, subject, message, sender, sender_id: bodySenderId, sender_email: bodySenderEmail, sender_type: bodySenderType, toType } = req.body;

    // Validate required fields
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      console.error('Invalid recipients:', recipients);
      return res.status(400).json({ msg: 'Valid recipients array is required' });
    }
    if (!subject || !message || !(sender || bodySenderId || bodySenderEmail)) {
      console.error('Missing required fields:', { subject, message, sender, bodySenderId, bodySenderEmail });
      return res.status(400).json({ msg: 'subject, message, and sender or sender_id/sender_email are required' });
    }

    try {
      // Determine sender information
      let senderId = bodySenderId || null;
      let senderEmail = bodySenderEmail || null;
      let senderName = sender || null;
      let senderType = bodySenderType || null;

      // If sender_type is explicitly provided as 'admin', trust it and verify
      if (senderType === 'admin') {
        console.log('Sender type explicitly provided as admin, verifying...');
        
        // Verify admin by ID if provided
        if (senderId) {
          const adminCheckSql = 'SELECT id, email, username FROM admin WHERE id = ? LIMIT 1';
          const admin = await new Promise((resolve) => {
            db.query(adminCheckSql, [senderId], (err, rows) => {
              if (err || !rows || rows.length === 0) {
                console.log(`Admin not found by ID: ${senderId}`);
                resolve(null);
              } else {
                console.log(`Admin verified by ID:`, rows[0]);
                resolve(rows[0]);
              }
            });
          });

          if (admin) {
            senderId = admin.id;
            senderEmail = admin.email;
            senderName = admin.username;
            senderType = 'admin';
            console.log(`Sender confirmed as admin: ${senderName} (${senderEmail})`);
          }
        }
        
        // If not verified by ID, verify by email
        if (!senderType && senderEmail) {
          const adminByEmailSql = 'SELECT id, email, username FROM admin WHERE email = ? LIMIT 1';
          const adminByEmail = await new Promise((resolve) => {
            db.query(adminByEmailSql, [senderEmail], (err, rows) => {
              if (err || !rows || rows.length === 0) {
                console.log(`Admin not found by email: ${senderEmail}`);
                resolve(null);
              } else {
                console.log(`Admin verified by email:`, rows[0]);
                resolve(rows[0]);
              }
            });
          });

          if (adminByEmail) {
            senderId = adminByEmail.id;
            senderName = adminByEmail.username;
            senderType = 'admin';
            console.log(`Sender confirmed as admin: ${senderName} (${senderEmail})`);
          }
        }
      }

      // If sender_type is still not determined, try to determine it
      if (!senderType) {
        console.log('Determining sender type automatically...');
        
        // First, try to determine if sender is an admin by ID
        if (senderId) {
          const adminCheckSql = 'SELECT id, email, username FROM admin WHERE id = ? LIMIT 1';
          const admin = await new Promise((resolve) => {
            db.query(adminCheckSql, [senderId], (err, rows) => {
              if (err || !rows || rows.length === 0) {
                console.log(`Admin not found by ID: ${senderId}`);
                resolve(null);
              } else {
                console.log(`Admin found by ID:`, rows[0]);
                resolve(rows[0]);
              }
            });
          });

          if (admin) {
            senderType = 'admin';
            senderId = admin.id;
            senderEmail = admin.email;
            senderName = admin.username;
            console.log(`Sender identified as admin by ID: ${senderName} (${senderEmail})`);
          }
        }

        // If not found by ID, check by email
        if (!senderType && senderEmail) {
          const adminByEmailSql = 'SELECT id, email, username FROM admin WHERE email = ? LIMIT 1';
          const adminByEmail = await new Promise((resolve) => {
            db.query(adminByEmailSql, [senderEmail], (err, rows) => {
              if (err || !rows || rows.length === 0) {
                console.log(`Admin not found by email: ${senderEmail}`);
                resolve(null);
              } else {
                console.log(`Admin found by email:`, rows[0]);
                resolve(rows[0]);
              }
            });
          });

          if (adminByEmail) {
            senderType = 'admin';
            senderId = adminByEmail.id;
            senderName = adminByEmail.username;
            console.log(`Sender identified as admin by email: ${senderName} (${senderEmail})`);
          } else {
            // Check if sender is a student
            const studentByEmailSql = 'SELECT id, email, username FROM students WHERE email = ? LIMIT 1';
            const studentByEmail = await new Promise((resolve) => {
              db.query(studentByEmailSql, [senderEmail], (err, rows) => {
                if (err || !rows || rows.length === 0) {
                  console.log(`Student not found by email: ${senderEmail}`);
                  resolve(null);
                } else {
                  console.log(`Student found by email:`, rows[0]);
                  resolve(rows[0]);
                }
              });
            });

            if (studentByEmail) {
              senderType = 'user';
              senderId = studentByEmail.id;
              senderName = studentByEmail.username;
              console.log(`Sender identified as student: ${senderName} (${senderEmail})`);
            }
          }
        }

        // If still not determined, use getSenderDetails fallback
        if (!senderType) {
          console.log(`Using getSenderDetails fallback for: ${senderName || senderEmail || senderId}`);
          const details = await getSenderDetails(senderName || senderEmail || (senderId ? String(senderId) : ''));
          senderId = senderId || details.senderId;
          senderEmail = senderEmail || details.senderEmail;
          senderName = senderName || details.senderName;
          senderType = details.senderType || 'user';
          console.log(`Fallback result:`, { senderId, senderEmail, senderName, senderType });
        }
      }

      // Normalize senderEmail
      if (senderEmail && typeof senderEmail === 'string') {
        senderEmail = senderEmail.trim().toLowerCase();
      }

      // Determine recipient type based on toType
      let recipientType = 'user'; // Default
      if (typeof toType === 'string') {
        const t = toType.toLowerCase();
        if (t === 'superadmin') recipientType = 'superadmin';
        else if (t === 'admin' || t === 'college' || t === 'institute') recipientType = 'admin';
        else if (t === 'partner') recipientType = 'partner';
        else if (t === 'user' || t === 'student' || t === 'student-user') recipientType = 'user';
      }

      console.log(`Final sender details: ID=${senderId}, Email=${senderEmail}, Name=${senderName}, Type=${senderType}`);
      console.log(`Recipient type: ${recipientType}`);

      // Insert a separate notification record for each recipient
      const notificationPromises = recipients.map(async (recipient) => {
        // Use recipient.type if provided, otherwise use the determined recipientType
        const finalRecipientType = recipient.type || recipientType;
        
        const notificationSql = `
          INSERT INTO notifications (
            subject, body,
            sender_id, sender_email, sender_name, sender_type,
            recipient_id, recipient_email, recipient_name, recipient_type,
            status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        return new Promise((resolve, reject) => {
          db.query(notificationSql, [
            subject,
            message,
            senderId || null,
            senderEmail || null,
            senderName || null,
            senderType, // This should now be correctly set to 'admin' for admin senders
            recipient.id || null,
            recipient.email || null,
            recipient.name || null,
            finalRecipientType,
            'sent'
          ], (err, result) => {
            if (err) {
              console.error('Error inserting notification for recipient', recipient, err);
              return reject(err);
            }
            console.log(`Inserted notification with ID: ${result.insertId}`);
            resolve(result.insertId);
          });
        });
      });

      const notificationIds = await Promise.all(notificationPromises);

      // Send emails in background
      sendAdminEmailsInBackground(db, notificationIds, recipients, subject, message);

      res.json({
        msg: 'Notification sent and stored successfully',
        notificationIds,
        totalRecipients: recipients.length,
        senderType: senderType,
        recipientType: recipientType
      });

    } catch (error) {
      console.error('Error in send-user-notification:', error);
      res.status(500).json({
        msg: 'Server error: ' + (error.message || String(error)),
        code: error.code
      });
    }
  });

  // GET /api/user-to-admin-notifications?email=... - fetch notifications sent by users to admins
  router.get('/user-to-admin-notifications', (req, res) => {
    const email = req.query.email;
    if (!email) return res.status(400).json({ msg: 'Email is required' });

    // Find notifications where sender_type = 'user' and this admin is a recipient
    const sql = `
      SELECT 
        id,
        subject,
        body,
        sender_id,
        sender_email,
        sender_name as sender,
        sender_type,
        recipient_id,
        recipient_email,
        recipient_name,
        recipient_type,
        status,
        read_status,
        error_message,
        sent_at,
        created_at
      FROM notifications
      WHERE sender_type = 'user'
        AND recipient_email = ?
        AND status = 'sent'
      ORDER BY created_at DESC
    `;

    db.query(sql, [email], (err, rows) => {
      if (err) {
        console.error('Error fetching user-to-admin notifications:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(rows);
    });
  });

  async function sendAdminEmailsInBackground(db, notificationIds, recipients, subject, body) {
    console.log(`Starting background email sending for notifications: ${notificationIds.join(', ')}`);
    
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('Email credentials not configured. Marking all as sent for demo.');
      
      // Update all notifications to sent status
      notificationIds.forEach((id, index) => {
        db.query(
          `UPDATE notifications 
           SET status = 'sent', sent_at = NOW() 
           WHERE id = ?`,
          [id],
          (err) => {
            if (err) console.error('Error updating notification status:', err);
            else console.log(`Marked as sent: notification ID ${id} to ${recipients[index].email}`);
          }
        );
      });
      return;
    }
    
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.verify();
      console.log('Email transporter verified successfully');

      // Send emails and update status for each recipient
      const emailPromises = recipients.map(async (recipient, index) => {
        const notificationId = notificationIds[index];
        try {
          console.log(`Sending email to: ${recipient.email}`);
          
          const mailOptions = {
            from: process.env.EMAIL_USER,
            to: recipient.email,
            subject: subject,
            html: `
              <h2>${subject}</h2>
              <p>${body.replace(/\n/g, '<br>')}</p>
              <hr>
              <p><strong>Recipient:</strong> ${recipient.name}</p>
              <p><strong>Sent by:</strong> ${process.env.EMAIL_USER}</p>
            `
          };
          
          await transporter.sendMail(mailOptions);
          
          // Update notification status to sent
          db.query(
            `UPDATE notifications 
             SET status = 'sent', sent_at = NOW() 
             WHERE id = ?`,
            [notificationId],
            (err) => {
              if (err) console.error('Error updating sent status:', err);
              else console.log(`Marked as sent: notification ID ${notificationId} to ${recipient.email}`);
            }
          );
        } catch (error) {
          console.error(`Failed to send email to ${recipient.email}:`, error);
          
          // Update notification status to failed
          db.query(
            `UPDATE notifications 
             SET status = 'failed', error_message = ? 
             WHERE id = ?`,
            [error.message.substring(0, 255), notificationId],
            (err) => {
              if (err) console.error('Error updating failed status:', err);
            }
          );
        }
      });
      
      await Promise.all(emailPromises);
      console.log('Background email sending completed');
    } catch (error) {
      console.error('Error in background email sending:', error);
    }
  }

  // GET /api/admin-notifications - fetch all sent admin notifications
  router.get('/admin-notifications', (req, res) => {
    // Support ?all=1 to fetch all statuses
    const showAll = req.query.all === '1' || req.query.all === 'true';
    const whereClause = showAll ? '1' : "status = 'sent'";
    // Fix: Use only GROUP BY columns that are functionally dependent or aggregate all non-grouped columns
    // We'll select MIN(id), MIN(body), etc. for non-grouped columns, or use ANY_VALUE for MySQL 5.7+.
    const sql = `
      SELECT 
        MIN(n.id) as id,
        n.subject,
        n.sender_name,
        n.created_at,
        MIN(n.body) as body,
        MIN(n.sender_id) as sender_id,
        MIN(n.sender_email) as sender_email,
        MIN(n.sender_type) as sender_type,
        MIN(n.recipient_id) as recipient_id,
        MIN(n.recipient_email) as recipient_email,
        MIN(n.recipient_name) as recipient_name,
        MIN(n.recipient_type) as recipient_type,
        MIN(n.status) as status,
        MIN(n.read_status) as read_status,
        MIN(n.error_message) as error_message,
        MIN(n.sent_at) as sent_at,
        COUNT(*) as total_recipients,
        COUNT(CASE WHEN n.status = 'sent' THEN 1 END) as sent_count,
        COUNT(CASE WHEN n.status = 'failed' THEN 1 END) as failed_count
      FROM notifications n
      WHERE ${whereClause} AND n.sender_type = 'admin'
      GROUP BY n.subject, n.sender_name, n.created_at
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

  // POST /api/test-email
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

  // GET /api/test
  router.get('/test', (req, res) => {
    res.json({ msg: 'API is working correctly' });
  });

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

  // GET /notifications
  router.get('/notifications', (req, res) => {
    const { status, university } = req.query;
    let sql = `
      SELECT id, subject, body, status, read_status, created_at
      FROM notifications
      WHERE sender_type = 'superadmin'
    `;
    const params = [];

    // Apply filters if provided
    const conditions = [];
    if (status && status !== 'all') {
      conditions.push(`status = ?`);
      params.push(status);
    }
    if (university) {
      conditions.push(`recipient_name = ?`);
      params.push(university);
    }
    if (conditions.length > 0) {
      sql += ` AND ${conditions.join(' AND ')}`;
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

  router.post('/notifications/send', async (req, res) => {
    const { universities, subject, body, sender_id: bodySenderId, sender_email: bodySenderEmail, sender_name: bodySenderName, sender_type: bodySenderType } = req.body;

    if (!universities || !subject || !body) {
      return res.status(400).json({ msg: 'Universities, subject, and body are required' });
    }
    
    try {
      // resolve sender info (allow superadmin to pass their id/email/name/type)
      const senderId = bodySenderId || null;
      const senderEmail = bodySenderEmail || null;
      // replace 'System'/'system' defaults with Superadmin / superadmin
      const senderName = bodySenderName || 'Superadmin';
      const senderType = bodySenderType || 'superadmin';

      // 1. Get institute details for selected universities
      // Change: group by email only so we get one row per unique admin email
      const instituteSql = `
        SELECT 
          email,
          MIN(university_name) AS university_name,
          MIN(id) AS id,
          MIN(university_logo) AS university_logo,
          MIN(colg_id) AS colg_id
        FROM programs 
        WHERE university_name IN (?) 
          AND email IS NOT NULL 
          AND email != ''
        GROUP BY email
      `;
      
      const institutesRaw = await new Promise((resolve, reject) => {
        db.query(instituteSql, [universities], (err, results) => {
          if (err) reject(err);
          else resolve(results || []);
        });
      });
      
      // Defensive dedupe by email (in case DB still returns duplicates)
      const uniqueByEmail = {};
      institutesRaw.forEach(row => {
        const emailKey = (row.email || '').toLowerCase().trim();
        if (!emailKey) return;
        if (!uniqueByEmail[emailKey]) {
          uniqueByEmail[emailKey] = row;
        }
      });
      const institutes = Object.values(uniqueByEmail);

      if (institutes.length === 0) {
        return res.status(400).json({ msg: 'No valid email addresses found for the selected universities' });
      }
      
      // 2. Prepare recipient data and send emails in the background
      const notificationPromises = institutes.map(async (institute) => {
        // Create notification record for this institute
        const notificationSql = `
          INSERT INTO notifications (
            subject, body, 
            sender_name, sender_type, sender_id, sender_email,
            recipient_id, recipient_email, recipient_name, recipient_type,
            status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const notificationResult = await new Promise((resolve, reject) => {
          db.query(notificationSql, [
            subject,
            body,
            senderName,
            senderType,
            senderId,
            senderEmail,
            // per request: map university -> admin recipient_type and use colg_id/program_id as recipient_id
            institute.id || institute.program_id || null,
            institute.email,
            institute.university_name,
            'admin',
            'sent'
          ], (err, result) => {
            if (err) reject(err);
            else resolve(result);
          });
        });
        
        const notificationId = notificationResult.insertId;
        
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
              mailOptions.attachments.push({
                filename: 'university_logo.png',
                content: logoBuffer,
                cid: `university_logo_${institute.university_name.replace(/[^a-zA-Z0-9]/g, '_')}`,
                encoding: 'base64'
              });
            }
            
            await transporter.sendMail(mailOptions);
            
            // Update notification status to sent
            db.query(
              `UPDATE notifications SET status = 'sent', sent_at = NOW() WHERE id = ?`,
              [notificationId],
              (err) => {
                if (err) console.error('Error updating notification status:', err);
              }
            );
          } else {
            console.log(`Skipping email to ${institute.email} (credentials not configured)`);
            // Update notification status to sent for demo
            db.query(
              `UPDATE notifications SET status = 'sent', sent_at = NOW() WHERE id = ?`,
              [notificationId],
              (err) => {
                if (err) console.error('Error updating notification status:', err);
              }
            );
          }
        } catch (error) {
          console.error(`Failed to send email to ${institute.email}:`, error);
          
          // Update notification status to failed
          db.query(
            `UPDATE notifications SET status = 'failed', error_message = ? WHERE id = ?`,
            [error.message.substring(0, 255), notificationId],
            (err) => {
              if (err) console.error('Error updating notification status:', err);
            }
          );
        }
        
        return notificationId;
      });
      
      const notificationIds = await Promise.all(notificationPromises);
      
      res.json({ 
        msg: 'Notification processed successfully', 
        notificationIds,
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
      // Aggregate notifications sent TO admin recipients by superadmin.
      // Group by subject and sender_name and use MIN(...) for scalar fields to satisfy ONLY_FULL_GROUP_BY.
      // Include MIN(body) so aggregated items carry the Message Body.
      let sql = `
        SELECT
          MIN(id) AS id,
          subject,
          MIN(body) AS body,
          sender_name,
          MIN(sender_email) AS sender_email,
          MIN(sender_id) AS sender_id,
          MIN(sender_type) AS sender_type,
          MIN(created_at) AS created_at,
          GROUP_CONCAT(DISTINCT recipient_name SEPARATOR '||') AS universities,
          GROUP_CONCAT(DISTINCT recipient_email SEPARATOR '||') AS recipient_emails,
          COUNT(*) AS total_recipients
        FROM notifications
        WHERE recipient_type = 'admin' AND sender_type = 'superadmin'
      `;
      const params = [];

      if (type && type !== 'all') {
        if (type === 'university') {
          sql += ` AND status = ?`;
          params.push('sent');
        } else if (type === 'partner') {
          resolve([]);
          return;
        }
      }

      sql += ` GROUP BY subject, sender_name ORDER BY created_at DESC`;

      db.query(sql, params, (err, results) => {
        if (err) return reject(err);
        // Transform aggregated rows to expected client format
        const transformed = (results || []).map(row => {
          const uniArr = row.universities ? String(row.universities).split('||').filter(Boolean) : [];
          const emailsArr = row.recipient_emails ? String(row.recipient_emails).split('||').filter(Boolean) : [];
          return {
            id: `uni_${row.id}`,
            subject: row.subject,
            body: row.body || null,
            type: 'university',
            email: emailsArr[0] || null,
            status: 'sent',
            created_at: row.created_at,
            universities: uniArr,
            universities_names: uniArr,
            total_recipients: row.total_recipients || uniArr.length
          };
        });
        console.log(`Found ${transformed.length} aggregated university notifications`);
        resolve(transformed);
      });
    });
    
    const fetchPartnerNotifications = new Promise((resolve, reject) => {
      let sql = `SELECT 
        id, subject, body, sender_id, sender_email, sender_name, sender_type,
        recipient_id, recipient_email, recipient_name, recipient_type,
        status, read_status, error_message, sent_at, created_at
        FROM notifications WHERE recipient_type = 'partner'`;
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
            created_at: row.created_at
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

  // GET /api/partnersnotifications - fetch all partners for select dropdown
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
// POST /api/partner-notifications/send - send notification to partners
  router.post('/partner-notifications/send', async (req, res) => {
    const { partners, subject, body, sender_id: bodySenderId, sender_email: bodySenderEmail, sender_name: bodySenderName, sender_type: bodySenderType } = req.body;
    
    if (!partners || !Array.isArray(partners) || partners.length === 0 || !subject || !body) {
      return res.status(400).json({ msg: 'Partners, subject, and body are required' });
    }
    
    try {
      // resolve sender info (allow superadmin sender)
      const senderId = bodySenderId || null;
      const senderEmail = bodySenderEmail || null;
      const senderName = bodySenderName || 'Superadmin';
      const senderType = bodySenderType || 'superadmin';

      // Normalize partners array: accept either [{value: id}] or [id]
      console.log('partner-notifications/send - incoming partners payload:', partners);
      const partnerIds = partners
        .map(p => {
          if (p == null) return null;
          if (typeof p === 'object') return p.value ?? p.id ?? p._id ?? null;
          // primitive (number or string id)
          return p;
        })
        .filter(id => id !== null && id !== undefined && String(id).trim() !== '');

      if (partnerIds.length === 0) {
        return res.status(400).json({ msg: 'No valid partners found in request payload' });
      }

      // Get partner details for selected partners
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
        
        // Create notification record for this partner (persist sender info)
        const insertSql = `
          INSERT INTO notifications (
            subject, body, 
            recipient_type, recipient_id, recipient_email, recipient_name,
            sender_name, sender_type, sender_id, sender_email,
            status
          ) VALUES (?, ?, 'partner', ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const notificationResult = await new Promise((resolve, reject) => {
          db.query(insertSql, [
            subject, 
            body, 
            partner.id, 
            partner.email, 
            partner.name,
            senderName,
            senderType,
            senderId,
            senderEmail,
            status
          ], (err, result) => {
            if (err) reject(err);
            else resolve(result);
          });
        });
         
         const notificationId = notificationResult.insertId;
         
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
             
             // Update notification status to sent
             db.query(
               `UPDATE notifications SET status = 'sent', sent_at = NOW() WHERE id = ?`,
               [notificationId],
               (err) => {
                 if (err) console.error('Error updating notification status:', err);
               }
             );
           } catch (error) {
             console.error(`Failed to send email to ${partner.email}:`, error);
             status = 'failed';
             
             // Update notification status to failed
             db.query(
               `UPDATE notifications SET status = 'failed', error_message = ? WHERE id = ?`,
               [error.message.substring(0, 255), notificationId],
               (err) => {
                 if (err) console.error('Error updating notification status:', err);
               }
             );
           }
         } else {
           console.log(`Skipping email to ${partner.email} (credentials not configured)`);
           // Update notification status to sent for demo
           db.query(
             `UPDATE notifications SET status = 'sent', sent_at = NOW() WHERE id = ?`,
             [notificationId],
             (err) => {
               if (err) console.error('Error updating notification status:', err);
             }
           );
         }
         
         results.push({
           partnerId: partner.id,
           email: partner.email,
           status,
           notificationId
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
      SELECT id, subject, body, status, created_at, read_status
      FROM notifications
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

  router.get('/user-notifications', (req, res) => {
    const email = req.query.email;
    const type = req.query.type; // 'sent' or 'received'
    
    if (!email) return res.status(400).json({ msg: 'Email is required' });

    const normalizedEmail = (email || '').toLowerCase().trim();
    let sql;
    let params;

    if (type === 'sent') {
      // Notifications sent BY the user (to admins)
      sql = `
        SELECT 
          id, subject, body, status, read_status, created_at, sent_at,
          sender_id, sender_email, sender_name, sender_type,
          recipient_id, recipient_email, recipient_name, recipient_type
        FROM notifications 
        WHERE LOWER(TRIM(sender_email)) = ?
          AND sender_type = 'user'
          AND recipient_type = 'admin'
        ORDER BY created_at DESC
      `;
      params = [normalizedEmail];
    } else {
      // Notifications sent TO the user (from admins) - default
      sql = `
        SELECT 
          id, subject, body, status, read_status, created_at, sent_at,
          sender_id, sender_email, sender_name, sender_type,
          recipient_id, recipient_email, recipient_name, recipient_type
        FROM notifications 
        WHERE LOWER(TRIM(recipient_email)) = ?
          AND recipient_type = 'user'
          AND sender_type = 'admin'
        ORDER BY created_at DESC
      `;
      params = [normalizedEmail];
    }

    db.query(sql, params, (err, rows) => {
      if (err) {
        console.error('Error fetching user notifications:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(rows);
    });
  });

  // POST /api/user-notifications/send - admin sends notification to users
  router.post('/user-notifications/send', async (req, res) => {
    const { recipients, subject, body, sender, sender_id: bodySenderId, sender_email: bodySenderEmail } = req.body;
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0 || !subject || !body || !(sender || bodySenderId || bodySenderEmail)) {
      return res.status(400).json({ msg: 'recipients, subject, body, sender or sender_id/sender_email required' });
    }
    try {
      // Prefer explicit sender_id / sender_email from client (admin panel)
      let senderId = bodySenderId || null;
      let senderEmail = bodySenderEmail || null;
      let senderName = sender || null;
      let senderType = null;

      // If senderId provided but email missing, try to fetch admin email by id
      if (senderId && !senderEmail) {
        const fetchAdminEmailSql = 'SELECT email, username, id FROM admin WHERE id = ? LIMIT 1';
        const adminRow = await new Promise((resolve) => {
          db.query(fetchAdminEmailSql, [senderId], (err, rows) => {
            if (err || !rows || rows.length === 0) resolve(null);
            else resolve(rows[0]);
          });
        });
        if (adminRow) {
          senderEmail = adminRow.email || senderEmail;
          senderName = senderName || adminRow.username || senderName;
          senderType = 'admin';
          senderId = adminRow.id;
        }
      }

      // If no sender email determined yet, use getSenderDetails fallback
      if (!senderEmail) {
        const details = await getSenderDetails(sender || senderName || (senderId ? String(senderId) : ''));
        // Only override values if not already set from body/admin-id lookup
        senderId = senderId || details.senderId;
        senderEmail = senderEmail || details.senderEmail;
        senderName = senderName || details.senderName;
        senderType = senderType || details.senderType;
      } else {
        // If we have senderEmail but not senderType, attempt to detect by querying admin table by email
        if (!senderType) {
          const adminByEmailSql = 'SELECT id, username FROM admin WHERE email = ? LIMIT 1';
          const adminByEmail = await new Promise((resolve) => {
            db.query(adminByEmailSql, [senderEmail], (err, rows) => {
              if (err || !rows || rows.length === 0) resolve(null);
              else resolve(rows[0]);
            });
          });
          if (adminByEmail) {
            senderType = 'admin';
            senderId = senderId || adminByEmail.id;
            senderName = senderName || adminByEmail.username;
          } else {
            // fallback to user type if nothing matches
            senderType = senderType || 'user';
          }
        }
      }

      // Ensure senderEmail is normalized (or null)
      if (senderEmail && typeof senderEmail === 'string') {
        senderEmail = senderEmail.trim().toLowerCase();
      }

      // Insert notifications for each recipient using resolved senderId/senderEmail
      const values = recipients.map(r => [
        r.email,
        r.name || '',
        subject,
        body,
        senderName || '',
        senderId || null,
        senderEmail || null,
        senderType || 'admin',
        'user',
        'sent'
      ]);

      db.query(
        'INSERT INTO notifications (recipient_email, recipient_name, subject, body, sender_name, sender_id, sender_email, sender_type, recipient_type, status) VALUES ?',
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
  
  router.put('/user-notifications/:id/read-status', (req, res) => {
    const { id } = req.params;
    const { readStatus } = req.body;
    
    console.log(`Updating user notification ${id} to status: ${readStatus}`);
    
    db.query(
      'UPDATE notifications SET read_status = ? WHERE id = ? AND recipient_type = "user"',
      [readStatus, id],
      (err, result) => {
        if (err) {
          console.error('Error updating user notification read status:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (result.affectedRows === 0) {
          console.log(`No user notification found with ID: ${id}`);
          return res.status(404).json({ msg: 'Notification not found' });
        }
        
        console.log(`Successfully updated user notification ${id} to status: ${readStatus}`);
        res.json({ 
          msg: 'Read status updated successfully', 
          readStatus: readStatus 
        });
      }
    );
  });

  // PUT /api/partner-notifications/:id/read-status - update partner notification read status
  router.put('/partner-notifications/:id/read-status', (req, res) => {
    const { id } = req.params;
    const { readStatus } = req.body; // 'read' or 'unread'
    
    db.query(
      'UPDATE notifications SET read_status = ? WHERE id = ? AND sender_type = "partner"',
      [readStatus, id],
      (err, result) => {
        if (err) {
          console.error('Error updating partner notification read status:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        if (result.affectedRows === 0) {
          console.log(`No partner notification found with ID: ${id}`);
          return res.status(404).json({ msg: 'Notification not found' });
        }
        
        console.log(`Successfully updated partner notification ${id} to status: ${readStatus}`);
        res.json({ 
          msg: 'Read status updated successfully', 
          readStatus: readStatus 
        });
      }
    );
  });

  // PUT /api/partner-received-notifications/:id/read-status - update partner notification read status
  router.put('/partner-received-notifications/:id/read-status', (req, res) => {
    const { id } = req.params;
    const { readStatus } = req.body; // 'read' or 'unread'
    
    db.query(
      'UPDATE notifications SET read_status = ? WHERE id = ? AND recipient_type = "partner"',
      [readStatus, id],
      (err) => {
        if (err) {
          console.error('Error updating partner notification read status:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        res.json({ msg: 'Read status updated successfully' });
      }
    );
  });

  // GET /api/partner-notifications/sent - fetch sent notifications for a partner
  router.get('/partner-notifications/sent', (req, res) => {
    const partnerId = req.query.partnerId;
    if (!partnerId) return res.status(400).json({ msg: 'Partner ID is required' });

    const sql = `
      SELECT 
        id,
        subject,
        body,
        created_at,
        status
      FROM notifications
      WHERE sender_type = 'partner' AND sender_id = ?
      ORDER BY created_at DESC
    `;

    db.query(sql, [partnerId], (err, results) => {
      if (err) {
        console.error('Error fetching sent partner notifications:', err);
        return res.status(500).json({ msg: 'Server error' });
      }
      res.json(results);
    });
  });

  // PUT /api/superadmin-notifications/:id/read-status - update superadmin notification read status
  router.put('/superadmin-notifications/:id/read-status', (req, res) => {
    const { id } = req.params;
    const { readStatus } = req.body;
    
    console.log(`Updating superadmin notification ${id} to status: ${readStatus}`);
    
    // First, check if the notification exists
    db.query(
      // now treat former 'system' as 'superadmin'
      'SELECT * FROM notifications WHERE id = ? AND sender_type = "superadmin"',
      [id],
      (err, results) => {
        if (err) {
          console.error('Error checking notification existence:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        console.log(`Found ${results.length} notifications with ID ${id}`);
        
        if (results.length === 0) {
          console.log(`No notification found with ID: ${id}`);
          return res.status(404).json({ msg: 'Notification not found' });
        }
        
        // Update the read status
        db.query(
          'UPDATE notifications SET read_status = ? WHERE id = ? AND sender_type = "superadmin"',
          [readStatus, id],
          (err, result) => {
            if (err) {
              console.error('Error updating notification read status:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            console.log(`Update result: affected rows = ${result.affectedRows}`);
            
            if (result.affectedRows === 0) {
              console.log(`No notification updated with ID: ${id}`);
              return res.status(404).json({ msg: 'Notification not updated' });
            }
            
            console.log(`Successfully updated notification ${id} to status: ${readStatus}`);
            res.json({ 
              msg: 'Read status updated successfully', 
              readStatus: readStatus 
            });
          }
        );
      }
    );
  });

  router.put('/partner-received-superadmin-notifications/:id/read-status', (req, res) => {
    const { id } = req.params;
    const { readStatus } = req.body;
    
    console.log(`Updating partner notification ${id} to status: ${readStatus}`);
    
    // First, check if the notification exists and is from partner to superadmin
    db.query(
      'SELECT * FROM notifications WHERE id = ? AND recipient_type = "superadmin" AND sender_type = "partner"',
      [id],
      (err, results) => {
        if (err) {
          console.error('Error checking notification existence:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        console.log(`Found ${results.length} notifications with ID ${id}`);
        
        if (results.length === 0) {
          console.log(`No partner notification found with ID: ${id}`);
          return res.status(404).json({ msg: 'Notification not found' });
        }
        
        // Update the read status
        db.query(
          'UPDATE notifications SET read_status = ? WHERE id = ? AND recipient_type = "superadmin" AND sender_type = "partner"',
          [readStatus, id],
          (err, result) => {
            if (err) {
              console.error('Error updating notification read status:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            console.log(`Update result: affected rows = ${result.affectedRows}`);
            
            if (result.affectedRows === 0) {
              console.log(`No notification updated with ID: ${id}`);
              return res.status(404).json({ msg: 'Notification not updated' });
            }
            
            console.log(`Successfully updated notification ${id} to status: ${readStatus}`);
            res.json({ 
              msg: 'Read status updated successfully', 
              readStatus: readStatus 
            });
          }
        );
      }
    );
  });

  router.put('/admin-received-superadmin-notifications/:id/read-status', (req, res) => {
    const { id } = req.params;
    const { readStatus } = req.body;
    
    console.log(`Updating admin notification ${id} to status: ${readStatus}`);
    
    // First, check if the notification exists and is from admin to superadmin
    db.query(
      'SELECT * FROM notifications WHERE id = ? AND recipient_type = "superadmin" AND sender_type = "admin"',
      [id],
      (err, results) => {
        if (err) {
          console.error('Error checking notification existence:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        console.log(`Found ${results.length} notifications with ID ${id}`);
        
        if (results.length === 0) {
          console.log(`No admin notification found with ID: ${id}`);
          return res.status(404).json({ msg: 'Notification not found' });
        }
        
        // Update the read status
        db.query(
          'UPDATE notifications SET read_status = ? WHERE id = ? AND recipient_type = "superadmin" AND sender_type = "admin"',
          [readStatus, id],
          (err, result) => {
            if (err) {
              console.error('Error updating notification read status:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            console.log(`Update result: affected rows = ${result.affectedRows}`);
            
            if (result.affectedRows === 0) {
              console.log(`No notification updated with ID: ${id}`);
              return res.status(404).json({ msg: 'Notification not updated' });
            }
            
            console.log(`Successfully updated notification ${id} to status: ${readStatus}`);
            res.json({ 
              msg: 'Read status updated successfully', 
              readStatus: readStatus 
            });
          }
        );
      }
    );
  });

  router.put('/user-notifications/:id/read-status', (req, res) => {
    const { id } = req.params;
    const { readStatus } = req.body;
    
    console.log(`Updating user notification ${id} to status: ${readStatus}`);
    
    // First, check if the notification exists and is for a user
    db.query(
      'SELECT * FROM notifications WHERE id = ? AND recipient_type = "user"',
      [id],
      (err, results) => {
        if (err) {
          console.error('Error checking notification existence:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        console.log(`Found ${results.length} notifications with ID ${id}`);
        
        if (results.length === 0) {
          console.log(`No user notification found with ID: ${id}`);
          return res.status(404).json({ msg: 'Notification not found' });
        }
        
        // Update the read status
        db.query(
          'UPDATE notifications SET read_status = ? WHERE id = ? AND recipient_type = "user"',
          [readStatus, id],
          (err, result) => {
            if (err) {
              console.error('Error updating notification read status:', err);
              return res.status(500).json({ msg: 'Server error' });
            }
            
            console.log(`Update result: affected rows = ${result.affectedRows}`);
            
            if (result.affectedRows === 0) {
              console.log(`No notification updated with ID: ${id}`);
              return res.status(404).json({ msg: 'Notification not updated' });
            }
            
            console.log(`Successfully updated notification ${id} to status: ${readStatus}`);
            res.json({ 
              msg: 'Read status updated successfully', 
              readStatus: readStatus 
            });
          }
        );
      }
    );
  });

  // GET /api/debug/notification/:id - debug endpoint to check notification
  router.get('/debug/notification/:id', (req, res) => {
    const { id } = req.params;
    
    console.log(`Debug request for notification ID: ${id}`);
    
    // Check notifications table
    db.query(
      'SELECT * FROM notifications WHERE id = ?',
      [id],
      (err, results) => {
        if (err) {
          console.error('Error checking notifications:', err);
          return res.status(500).json({ msg: 'Server error' });
        }
        
        res.json({
          requestedId: id,
          notification: results[0] || null
        });
      }
    );
  });

  // GET /api/debug/admins - List all admins for debugging
  router.get('/debug/admins', (req, res) => {
  db.query('SELECT id, email, username FROM admin', (err, rows) => {
    if (err) {
      console.error('Error fetching admins:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    res.json(rows);
  });
 });

 // GET /api/current-user - get current superadmin user
 router.get('/current-user', (req, res) => {
  // This is a simplified version. In a real app, you would get the user from the session or token
  db.query('SELECT id, email, username FROM superadmin LIMIT 1', (err, results) => {
    if (err) {
      console.error('Error fetching current user:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ msg: 'No superadmin found' });
    }
    
    res.json(results[0]);
  });
 });
 // Add this to your notification routes
router.get('/admin-notifications/superadmin-to-admin', (req, res) => {
  const colg_id = req.query.colg_id;
  
  if (!colg_id) {
    return res.status(400).json({ msg: 'College ID is required' });
  }

  const sql = `
    SELECT 
      id, subject, body, status, read_status, created_at, sent_at,
      sender_id, sender_email, sender_name, sender_type,
      recipient_id, recipient_email, recipient_name, recipient_type
    FROM notifications 
    WHERE recipient_type = 'admin' 
      AND sender_type = 'superadmin'
      AND recipient_id = ?
      AND status = 'sent'
    ORDER BY created_at DESC
    LIMIT 5
  `;

  db.query(sql, [colg_id], (err, results) => {
    if (err) {
      console.error('Error fetching superadmin to admin notifications:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
    
    console.log(`Found ${results.length} superadmin notifications for admin with colg_id ${colg_id}`);
    res.json(results);
  });
});

  return router;
};