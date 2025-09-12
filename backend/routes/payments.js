const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
module.exports = (db) => {
  const router = express.Router();
  
  // Ensure order_details table exists with the necessary columns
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
      error_code VARCHAR(50) NULL,
      error_description TEXT NULL,
      payment_method VARCHAR(50) NULL,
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
  
  // Helper function to update enrollment status
  const updateEnrollmentStatus = (enrollId, status) => {
    return new Promise((resolve, reject) => {
      console.log(`Updating enrollment status for enroll_id: ${enrollId} to status: ${status}`);
      
      // First check if the enrollment record exists
      db.query('SELECT id, paid_status FROM enroll WHERE id = ?', [enrollId], (checkErr, checkResult) => {
        if (checkErr) {
          console.error('Error checking enrollment record:', checkErr);
          reject(checkErr);
          return;
        }
        
        if (checkResult.length === 0) {
          console.warn('No enrollment record found for enroll_id:', enrollId);
          resolve({ affectedRows: 0 });
          return;
        }
        
        console.log('Current enrollment status:', checkResult[0].paid_status);
        
        // Update the enrollment record
        const updateEnrollSql = `UPDATE enroll SET paid_status = ? WHERE id = ?`;
        db.query(updateEnrollSql, [status, enrollId], (enrollErr, enrollResult) => {
          if (enrollErr) {
            console.error('Failed to update enrollment status:', enrollErr);
            reject(enrollErr);
            return;
          }
          
          console.log('Enrollment status updated successfully:', {
            enrollId,
            status,
            affectedRows: enrollResult.affectedRows
          });
          
          resolve(enrollResult);
        });
      });
    });
  };
  
  // Helper function to extract enroll_id from plan_details
  const extractEnrollId = (planDetails) => {
    if (!planDetails) return null;
    
    try {
      // If planDetails is a string, parse it
      const details = typeof planDetails === 'string' ? JSON.parse(planDetails) : planDetails;
      return details.enroll_id || null;
    } catch (e) {
      console.error('Error parsing plan_details:', e);
      return null;
    }
  };
  
  // POST /api/create-payment-order
  router.post('/create-payment-order', async (req, res) => {
    try {
      const { 
        amount, 
        currency = 'INR', 
        program_title, 
        university, 
        customer_name, 
        email, 
        plan_details
      } = req.body || {};
      
      if (!amount || !program_title) {
        return res.status(400).json({ success: false, message: 'amount and program_title are required' });
      }
      
      // Extract enroll_id from plan_details
      const enroll_id = extractEnrollId(plan_details);
      
      // Set enrollment status to pending when payment is initiated
      if (enroll_id) {
        try {
          await updateEnrollmentStatus(enroll_id, 'pending');
        } catch (err) {
          console.error('Failed to set enrollment status to pending:', err);
          // Continue with payment order creation even if status update fails
        }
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
        plan_details ? JSON.stringify(plan_details) : null
      ];
      
      db.query(insertSql, insertParams, (err, result) => {
        if (err) {
          console.error('order_details insert (created) error:', err);
          return res.json({ success: true, order, key_id: keyId });
        }
        
        return res.json({ 
          success: true, 
          order, 
          key_id: keyId, 
          order_db_id: result.insertId,
          enroll_id
        });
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
        payment_method
      } = req.body || {};
      
      console.log('Payment verification request:', {
        razorpay_payment_id,
        razorpay_order_id
      });
      
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ success: false, message: 'Missing payment verification fields' });
      }
      
      // First, get the order details from our database to retrieve plan_details
      let enroll_id = null;
      try {
        const orderQuery = `SELECT plan_details FROM order_details WHERE razorpay_order_id = ?`;
        const orderResult = await new Promise((resolve, reject) => {
          db.query(orderQuery, [razorpay_order_id], (err, result) => {
            if (err) reject(err);
            else resolve(result);
          });
        });
        
        if (orderResult && orderResult.length > 0) {
          const planDetails = orderResult[0].plan_details;
          enroll_id = extractEnrollId(planDetails);
          console.log('Retrieved enroll_id from plan_details:', enroll_id);
        } else {
          console.warn('No order found with razorpay_order_id:', razorpay_order_id);
        }
      } catch (err) {
        console.error('Error retrieving order details:', err);
      }
      
      // Default to failed, then update if verified
      let verified = false;
      if (keySecret) {
        try {
          const hmac = crypto
            .createHmac('sha256', keySecret)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');
          
          verified = hmac === razorpay_signature;
          console.log('Signature verification:', { 
            generated: hmac, 
            received: razorpay_signature, 
            verified 
          });
        } catch (e) {
          console.error('Error during signature verification:', e);
        }
      }
      
      // Set status based on verification result
      const status = verified ? 'paid' : 'failed';
      const verifiedAt = verified ? new Date() : null;
      
      // Update existing 'created' row for this order_id
      const updateSql = `UPDATE order_details
        SET razorpay_payment_id = ?, razorpay_signature = ?, status = ?, verified_at = ?, 
            program_title = COALESCE(?, program_title), university = COALESCE(?, university), 
            email = COALESCE(?, email), customer_name = COALESCE(?, customer_name),
            amount = COALESCE(?, amount), currency = COALESCE(?, currency), 
            plan_details = COALESCE(?, plan_details), payment_method = ?
        WHERE razorpay_order_id = ?`;
      const updateParams = [
        razorpay_payment_id,
        razorpay_signature,
        status, // This will now be 'paid' or 'failed'
        verifiedAt,
        program_title || null,
        university || null,
        email || null,
        customer_name || null,
        amount != null ? Number(amount) : null,
        currency || 'INR',
        plan_details ? JSON.stringify(plan_details) : null,
        payment_method || null,
        razorpay_order_id,
      ];
      
      db.query(updateSql, updateParams, async (err, result) => {
        if (err) {
          console.error('verify-payment update error:', err);
          return res.status(500).json({ success: false, message: 'Server error' });
        }
        
        // Update enrollment status if enroll_id is available
        if (enroll_id) {
          try {
            await updateEnrollmentStatus(enroll_id, status);
          } catch (err) {
            console.error('Failed to update enrollment status:', err);
            // Continue with the response even if enrollment update fails
          }
        } else {
          console.warn('No enroll_id available for payment verification');
        }
        
        return res.json({ 
          success: verified, 
          status: status, // Explicitly return status
          message: verified ? 'Payment verified' : 'Signature verification failed'
        });
      });
    } catch (e) {
      console.error('verify-payment error:', e);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  });
  
  // POST /api/payment-failed
  router.post('/payment-failed', async (req, res) => {
    const { order_id, payment_id, error_code, error_description } = req.body;
    
    console.log('Payment failed notification:', {
      order_id,
      payment_id,
      error_code
    });
    
    if (!order_id) {
      return res.status(400).json({ success: false, message: 'order_id is required' });
    }
    
    // First, get the order details from our database to retrieve plan_details
    let enroll_id = null;
    try {
      const orderQuery = `SELECT plan_details FROM order_details WHERE razorpay_order_id = ?`;
      const orderResult = await new Promise((resolve, reject) => {
        db.query(orderQuery, [order_id], (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });
      
      if (orderResult && orderResult.length > 0) {
        const planDetails = orderResult[0].plan_details;
        enroll_id = extractEnrollId(planDetails);
        console.log('Retrieved enroll_id from plan_details:', enroll_id);
      } else {
        console.warn('No order found with razorpay_order_id:', order_id);
      }
    } catch (err) {
      console.error('Error retrieving order details:', err);
    }
    
    // Update order_details table
    const updateSql = `UPDATE order_details 
      SET status = 'failed', error_code = ?, error_description = ?, razorpay_payment_id = ? 
      WHERE razorpay_order_id = ?`;
    
    db.query(updateSql, [error_code, error_description, payment_id, order_id], async (err, result) => {
      if (err) {
        console.error('payment-failed update error:', err);
        return res.status(500).json({ success: false, message: 'Server error' });
      }
      
      // Update enrollment status if enroll_id is available
      if (enroll_id) {
        try {
          await updateEnrollmentStatus(enroll_id, 'failed');
        } catch (err) {
          console.error('Failed to update enrollment status:', err);
          // Continue with the response even if enrollment update fails
        }
      } else {
        console.warn('No enroll_id available for payment failure');
      }
      
      return res.json({ 
        success: true, 
        status: 'failed',
        message: 'Payment failure recorded' 
      });
    });
  });
  
  // GET /api/payment-status/:payment_id
  router.get('/payment-status/:payment_id', async (req, res) => {
    const { payment_id } = req.params;
    db.query('SELECT id, razorpay_payment_id, status, verified_at, created_at, error_code, error_description FROM order_details WHERE razorpay_payment_id = ? ORDER BY id DESC LIMIT 1', [payment_id], (err, rows) => {
      if (err) return res.status(500).json({ success: false, message: 'Server error' });
      if (!rows || rows.length === 0) return res.status(404).json({ success: false, message: 'Not found' });
      return res.json({ success: true, payment: rows[0] });
    });
  });
  
  return router;
};