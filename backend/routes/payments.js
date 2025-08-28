const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');

module.exports = (db) => {
  const router = express.Router();

  // Ensure order_details table exists
  db.query(`
    CREATE TABLE IF NOT EXISTS order_details (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      razorpay_payment_id VARCHAR(100) NULL,
      razorpay_order_id VARCHAR(100) NULL,
      razorpay_signature VARCHAR(255) NULL,
      program_title VARCHAR(255) NULL,
      university VARCHAR(255) NULL,
      email VARCHAR(255) NULL,
      customer_name VARCHAR(255) NULL,
      amount DECIMAL(12,2) NULL,
      currency CHAR(3) DEFAULT 'INR',
      plan_details TEXT NULL,
      status VARCHAR(30) DEFAULT 'created',
      verified_at DATETIME NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_payment (razorpay_payment_id),
      INDEX idx_order (razorpay_order_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `, (err) => {
    if (err) console.error('Failed ensuring order_details table:', err);
  });

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  const razorpay = (keyId && keySecret)
    ? new Razorpay({ key_id: keyId, key_secret: keySecret })
    : null;

  // POST /api/create-payment-order
  router.post('/create-payment-order', async (req, res) => {
    try {
      const { amount, currency = 'INR', program_title, university, customer_name, email, plan_details } = req.body || {};

      if (!amount || !program_title) {
        return res.status(400).json({ success: false, message: 'amount and program_title are required' });
      }

      if (!razorpay) {
        // Fallback mock for local/dev without keys
        const mock = {
          id: 'order_mock_' + Date.now(),
          amount: Math.round(Number(amount) * 100),
          currency,
          receipt: 'rcpt_' + Date.now(),
          status: 'created',
        };
        return res.json({ success: true, order: mock, key_id: 'rzp_test_xxxxxxxxxxxx', mock: true });
      }

      const options = {
        amount: Math.round(Number(amount) * 100), // in paise
        currency,
        receipt: 'rcpt_' + Date.now(),
        notes: {
          program_title: program_title || '',
          university: university || '',
          customer_name: customer_name || '',
          email: email || '',
          plan_details: plan_details ? JSON.stringify(plan_details) : '',
        },
      };

      const order = await razorpay.orders.create(options);

      // Store an initial 'created' record for this order
      const insertSql = `INSERT INTO order_details
        (razorpay_order_id, program_title, university, email, customer_name, amount, currency, plan_details, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'created')`;
      const insertParams = [
        order.id,
        program_title || null,
        university || null,
        email || null,
        customer_name || null,
        amount != null ? Number(amount) : null,
        currency || 'INR',
        plan_details ? JSON.stringify(plan_details) : null,
      ];

      db.query(insertSql, insertParams, (err, result) => {
        if (err) {
          console.error('order_details insert (created) error:', err);
          // Still return order so frontend can proceed; DB can be reconciled later
          return res.json({ success: true, order, key_id: keyId });
        }
        return res.json({ success: true, order, key_id: keyId, order_db_id: result.insertId });
      });
    } catch (e) {
      console.error('create-payment-order error:', e);
      return res.status(500).json({ success: false, message: 'Failed to create order' });
    }
  });

  // POST /api/verify-payment
  router.post('/verify-payment', async (req, res) => {
    try {
      const {
        razorpay_payment_id,
        razorpay_order_id,
        razorpay_signature,
        program_title,
        university,
        email,
        customer_name,
        amount,
        currency = 'INR',
        plan_details,
      } = req.body || {};

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ success: false, message: 'Missing payment verification fields' });
      }

      // Default to failed, then update if verified
      let verified = false;
      if (keySecret) {
        const hmac = crypto
          .createHmac('sha256', keySecret)
          .update(`${razorpay_order_id}|${razorpay_payment_id}`)
          .digest('hex');
        verified = hmac === razorpay_signature;
      }

      const status = verified ? 'paid' : 'verification_failed';
      const verifiedAt = verified ? new Date() : null;

      // Update existing 'created' row for this order_id if exists; otherwise insert
      const updateSql = `UPDATE order_details
        SET razorpay_payment_id = ?, razorpay_signature = ?, status = ?, verified_at = ?, program_title = COALESCE(?, program_title),
            university = COALESCE(?, university), email = COALESCE(?, email), customer_name = COALESCE(?, customer_name),
            amount = COALESCE(?, amount), currency = COALESCE(?, currency), plan_details = COALESCE(?, plan_details)
        WHERE razorpay_order_id = ?`;
      const updateParams = [
        razorpay_payment_id,
        razorpay_signature,
        status,
        verifiedAt,
        program_title || null,
        university || null,
        email || null,
        customer_name || null,
        amount != null ? Number(amount) : null,
        currency || 'INR',
        plan_details ? JSON.stringify(plan_details) : null,
        razorpay_order_id,
      ];

      db.query(updateSql, updateParams, (err, result) => {
        if (err) {
          console.error('verify-payment update error:', err);
          return res.status(500).json({ success: false, message: 'Server error' });
        }
        if (result.affectedRows === 0) {
          // Fallback: insert if the row didn't exist
          const insertSql = `INSERT INTO order_details
            (razorpay_payment_id, razorpay_order_id, razorpay_signature, program_title, university, email, customer_name, amount, currency, plan_details, status, verified_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
          const insertParams = [
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature,
            program_title || null,
            university || null,
            email || null,
            customer_name || null,
            amount != null ? Number(amount) : null,
            currency || 'INR',
            plan_details ? JSON.stringify(plan_details) : null,
            status,
            verifiedAt,
          ];
          db.query(insertSql, insertParams, (err2) => {
            if (err2) {
              console.error('verify-payment insert error:', err2);
              return res.status(500).json({ success: false, message: 'Server error' });
            }
            return res.json({ success: verified, message: verified ? 'Payment verified' : 'Signature verification failed' });
          });
        } else {
          return res.json({ success: verified, message: verified ? 'Payment verified' : 'Signature verification failed' });
        }
      });
    } catch (e) {
      console.error('verify-payment error:', e);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  // GET /api/payment-status/:payment_id (mock/demo)
  router.get('/payment-status/:payment_id', async (req, res) => {
    const { payment_id } = req.params;
    // For demo: return last known DB status if exists
    db.query('SELECT id, razorpay_payment_id, status, verified_at, created_at FROM order_details WHERE razorpay_payment_id = ? ORDER BY id DESC LIMIT 1', [payment_id], (err, rows) => {
      if (err) return res.status(500).json({ success: false, message: 'Server error' });
      if (!rows || rows.length === 0) return res.status(404).json({ success: false, message: 'Not found' });
      return res.json({ success: true, payment: rows[0] });
    });
  });

  return router;
};