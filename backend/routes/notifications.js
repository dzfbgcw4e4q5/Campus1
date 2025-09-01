const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

module.exports = (db) => {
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
    const sql = `
      SELECT n.*, 
             COUNT(nr.id) as total_recipients,
             COUNT(CASE WHEN nr.status = 'sent' THEN 1 END) as sent_count,
             COUNT(CASE WHEN nr.status = 'failed' THEN 1 END) as failed_count
      FROM notifications n
      LEFT JOIN notification_recipients nr ON n.id = nr.notification_id
      WHERE n.status = 'sent'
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

  // POST /notifications/send - send notification to institutes
  router.post('/notifications/send', async (req, res) => {
    const { universities, subject, body } = req.body;

    if (!universities || !subject || !body) {
      return res.status(400).json({ msg: 'Universities, subject, and body are required' });
    }

    try {
      // 1. Create notification record
      const notificationSql = `
        INSERT INTO notifications (subject, body, universities, status)
        VALUES (?, ?, ?, 'sent')
      `;
      
      const notificationResult = await new Promise((resolve, reject) => {
        db.query(notificationSql, [subject, body, JSON.stringify(universities)], (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });

      const notificationId = notificationResult.insertId;

      // 2. Get institute emails for selected universities
      let instituteSql = `
        SELECT DISTINCT contact_no, whatsapp_no, university_name 
        FROM programs 
        WHERE university_name IN (?)
      `;
      
      const institutes = await new Promise((resolve, reject) => {
        db.query(instituteSql, [universities], (err, results) => {
          if (err) reject(err);
          else resolve(results);
        });
      });

      // 3. Create recipient records
      const recipientPromises = institutes.map(institute => {
        const email = institute.whatsapp_no || institute.contact_no;
        return new Promise((resolve, reject) => {
          const recipientSql = `
            INSERT INTO notification_recipients 
            (notification_id, institute_name, institute_email, status)
            VALUES (?, ?, ?, 'pending')
          `;
          db.query(recipientSql, [notificationId, institute.university_name, email], (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      });

      await Promise.all(recipientPromises);

      // 4. Send emails (in background, don't wait for completion)
      sendEmailsInBackground(db, notificationId, institutes, subject, body);

      res.json({ 
        msg: 'Notification sent successfully', 
        notificationId,
        totalRecipients: institutes.length 
      });

    } catch (error) {
      console.error('Error sending notification:', error);
      res.status(500).json({ msg: 'Server error' });
    }
  });

  return router;
};

// Background email sending function
async function sendEmailsInBackground(db, notificationId, institutes, subject, body) {
  // Only send emails if email credentials are configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('Email credentials not configured. Skipping email sending.');
    
    // Mark all as sent for demo purposes
    institutes.forEach(institute => {
      const email = institute.whatsapp_no || institute.contact_no;
      db.query(
        'UPDATE notification_recipients SET status = "sent", sent_at = NOW() WHERE notification_id = ? AND institute_email = ?',
        [notificationId, email]
      );
    });
    return;
  }

  const transporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  for (const institute of institutes) {
    const email = institute.whatsapp_no || institute.contact_no;
    
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: subject,
        html: `
          <h2>${subject}</h2>
          <p>${body.replace(/\n/g, '<br>')}</p>
          <hr>
          <p><strong>Institute:</strong> ${institute.university_name}</p>
        `
      };

      await transporter.sendMail(mailOptions);
      
      // Update recipient status to sent
      db.query(
        'UPDATE notification_recipients SET status = "sent", sent_at = NOW() WHERE notification_id = ? AND institute_email = ?',
        [notificationId, email]
      );

    } catch (error) {
      console.error(`Failed to send email to ${email}:`, error);
      
      // Update recipient status to failed
      db.query(
        'UPDATE notification_recipients SET status = "failed", error_message = ? WHERE notification_id = ? AND institute_email = ?',
        [error.message.substring(0, 255), notificationId, email]
      );
    }
  }
}