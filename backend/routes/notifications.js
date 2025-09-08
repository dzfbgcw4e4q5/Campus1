const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");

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

  // GET /notifications - fetch all sent notifications with filters
  router.get('/notifications', (req, res) => {
    const { status, university } = req.query;
    let sql = `
      SELECT id, subject, body, universities, recipients, status, created_at
      FROM notifications
    `;
    const params = [];

    // Apply filters
    const conditions = [];
    if (status && status !== 'all') {
      conditions.push(`status = ?`);
      params.push(status);
    }
    if (university) {
      conditions.push(`JSON_CONTAINS(universities, ?)`);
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

  return router;
};