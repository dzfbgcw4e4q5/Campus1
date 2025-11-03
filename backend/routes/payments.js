const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const jwt = require('jsonwebtoken');

module.exports = (db, authenticateToken) => {
  const router = express.Router();
  
  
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
  
  // Helper function to extract course_id from plan_details
  const extractCourseId = (planDetails) => {
    if (!planDetails) return null;
    
    try {
      // If planDetails is a string, parse it
      const details = typeof planDetails === 'string' ? JSON.parse(planDetails) : planDetails;
      return details.course_id || null;
    } catch (e) {
      console.error('Error parsing plan_details for course_id:', e);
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
      
      // Extract enroll_id and course_id from plan_details
      const enroll_id = extractEnrollId(plan_details);
      const course_id = extractCourseId(plan_details);
      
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
          enroll_id,
          course_id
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
      let course_id = null;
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
          course_id = extractCourseId(planDetails);
          console.log('Retrieved enroll_id:', enroll_id, 'and course_id:', course_id);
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
  
// GET /api/payment-history
router.get('/payment-history', authenticateToken, async (req, res) => {
  try {
    // Get user email from token
    const userEmail = req.user.email;
    
    // Get student's enrollments
    db.query(
      `SELECT id, fname, lname, email, course_id, colg_id, university_id, course_fees, paid_status 
       FROM enroll 
       WHERE email = ?`,
      [userEmail],
      (err, enrollments) => {
        if (err) {
          console.error('Error fetching enrollments:', err);
          return res.status(500).json({ error: 'Internal server error' });
        }
        
        if (enrollments.length === 0) {
          return res.status(404).json({ error: 'No enrollments found' });
        }
        
        const enrollmentIds = enrollments.map(e => e.id);
        const enrollmentIdStr = enrollmentIds.join(',');
        
        // Get payment history
        db.query(
          `SELECT od.*, 
                  e.fname, e.lname, e.email, e.phone, e.address, e.city_id, e.state_id, e.country_id, e.pincode,
                  e.course_id as enrollment_course_id
           FROM order_details od
           LEFT JOIN enroll e ON JSON_EXTRACT(od.plan_details, '$.enroll_id') = e.id
           WHERE JSON_EXTRACT(od.plan_details, '$.enroll_id') IN (${enrollmentIdStr})
           ORDER BY od.created_at DESC`,
          async (err, payments) => {
            if (err) {
              console.error('Error fetching payments:', err);
              return res.status(500).json({ error: 'Internal server error' });
            }
            
            // Process each payment to get program details
            const processedPayments = await Promise.all(payments.map(async (payment) => {
              // Try to get course_id from plan_details
              let course_id = null;
              
              if (payment.plan_details) {
                try {
                  const planDetails = typeof payment.plan_details === 'string' 
                    ? JSON.parse(payment.plan_details) 
                    : payment.plan_details;
                  course_id = planDetails.course_id;
                } catch (e) {
                  console.error('Error parsing plan_details:', e);
                }
              }
              
              // If no course_id in plan_details, use the enrollment_course_id
              if (!course_id && payment.enrollment_course_id) {
                course_id = payment.enrollment_course_id;
              }
              
              // Default values
              let programDetails = {
                course_name: payment.program_title || 'N/A',
                university_name: 'N/A',
                duration_value: 'N/A',
                duration_unit: '',
                currency: payment.currency || 'USD',
                price_amount: payment.amount || 0
              };
              
              // If we have a course_id, fetch the program details
              if (course_id) {
                try {
                  const programResults = await new Promise((resolve, reject) => {
                    db.query(
                      `SELECT course_name, university_name, duration_value, duration_unit, price_amount, currency 
                       FROM programs 
                       WHERE id = ?`,
                      [course_id],
                      (err, results) => {
                        if (err) reject(err);
                        else resolve(results);
                      }
                    );
                  });
                  
                  if (programResults.length > 0) {
                    const program = programResults[0];
                    programDetails = {
                      course_name: program.course_name || payment.program_title || 'N/A',
                      university_name: program.university_name || 'N/A',
                      duration_value: program.duration_value || 'N/A',
                      duration_unit: program.duration_unit || '',
                      currency: program.currency || payment.currency || 'USD',
                      price_amount: payment.amount || program.price_amount || 0
                    };
                  }
                } catch (err) {
                  console.error('Error fetching program details:', err);
                }
              }
              
              // Return the payment with program details
              return {
                ...payment,
                ...programDetails
              };
            }));
            
            // Get upcoming payments
            db.query(
              `SELECT e.id, e.fname, e.lname, e.course_fees, 
                      p.course_name, p.university_name, p.duration_value, p.duration_unit, p.currency
               FROM enroll e
               LEFT JOIN programs p ON e.course_id = p.id
               WHERE e.id IN (${enrollmentIdStr}) AND e.paid_status = 'Pending'`,
              (err, upcomingPayments) => {
                if (err) {
                  console.error('Error fetching upcoming payments:', err);
                  return res.status(500).json({ error: 'Internal server error' });
                }
                
                res.json({
                  payments: processedPayments,
                  upcomingPayments,
                  studentInfo: enrollments[0]
                });
              }
            );
          }
        );
      }
    );
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
  
// GET /api/receipt/:orderId
router.get('/receipt/:orderId', authenticateToken, async (req, res) => {
  try {
    // Import pdfkit only when needed to avoid issues if it's not installed
    let PDFDocument;
    try {
      PDFDocument = require('pdfkit');
    } catch (err) {
      console.error('pdfkit module not found:', err);
      return res.status(500).json({ error: 'PDF generation not available' });
    }
    
    const orderId = req.params.orderId;
    
    // First, get the payment details
    db.query(
      `SELECT od.*, 
              e.fname, e.lname, e.email, e.phone, e.address, e.city_id, e.state_id, e.country_id, e.pincode,
              e.course_id as enrollment_course_id
       FROM order_details od
       LEFT JOIN enroll e ON JSON_EXTRACT(od.plan_details, '$.enroll_id') = e.id
       WHERE od.id = ?`,
      [orderId],
      async (err, payments) => {
        if (err) {
          console.error('Error fetching payment details:', err);
          return res.status(500).json({ error: 'Internal server error' });
        }
        
        if (payments.length === 0) {
          return res.status(404).json({ error: 'Payment not found' });
        }
        
        const payment = payments[0];
        
        // Try to get course_id from plan_details
        let course_id = null;
        
        if (payment.plan_details) {
          try {
            const planDetails = typeof payment.plan_details === 'string' 
              ? JSON.parse(payment.plan_details) 
              : payment.plan_details;
            course_id = planDetails.course_id;
          } catch (e) {
            console.error('Error parsing plan_details:', e);
          }
        }
        
        // If no course_id in plan_details, use the enrollment_course_id
        if (!course_id && payment.enrollment_course_id) {
          course_id = payment.enrollment_course_id;
        }
        
        // Default program details
        let programDetails = {
          course_name: payment.program_title || 'N/A',
          university_name: 'N/A',
          duration_value: 'N/A',
          duration_unit: '',
          currency: payment.currency || 'USD',
          price_amount: payment.amount || 0
        };
        
        // If we have a course_id, fetch the program details
        if (course_id) {
          try {
            const programResults = await new Promise((resolve, reject) => {
              db.query(
                `SELECT course_name, university_name, duration_value, duration_unit, price_amount, currency 
                 FROM programs 
                 WHERE id = ?`,
                [course_id],
                (err, results) => {
                  if (err) reject(err);
                  else resolve(results);
                }
              );
            });
            
            if (programResults.length > 0) {
              const program = programResults[0];
              programDetails = {
                course_name: program.course_name || payment.program_title || 'N/A',
                university_name: program.university_name || 'N/A',
                duration_value: program.duration_value || 'N/A',
                duration_unit: program.duration_unit || '',
                currency: program.currency || payment.currency || 'USD',
                price_amount: payment.amount || program.price_amount || 0
              };
            }
          } catch (err) {
            console.error('Error fetching program details:', err);
          }
        }
        
        // Generate receipt number if not exists
        if (!payment.receipt_number) {
          const receiptNumber = `REC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
          
          // Check if the receipt_number column exists before trying to update it
          db.query("SHOW COLUMNS FROM order_details LIKE 'receipt_number'", (err, result) => {
            if (err) {
              console.error('Error checking for receipt_number column:', err);
              return;
            }
            
            if (result.length > 0) {
              // Column exists, update it
              db.query(
                `UPDATE order_details 
                 SET receipt_number = ?, receipt_generated = TRUE, receipt_generated_at = NOW() 
                 WHERE id = ?`,
                [receiptNumber, orderId],
                (err) => {
                  if (err) {
                    console.error('Error updating receipt info:', err);
                  } else {
                    payment.receipt_number = receiptNumber;
                  }
                }
              );
            } else {
              // Column doesn't exist, just set the receipt_number in memory
              payment.receipt_number = receiptNumber;
              console.log('Receipt columns not found in database, using in-memory receipt number');
            }
          });
        }
        
        // Create PDF
        const doc = new PDFDocument({
          margin: 50,
          size: 'A4',
          bufferPages: true
        });
        
        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=receipt-${payment.receipt_number || orderId}.pdf`);
        
        // Pipe the PDF to the response
        doc.pipe(res);
        
        // Helper function for adding a section header
        const addSectionHeader = (text) => {
          doc.fontSize(14)
             .fillColor('#2563eb')
             .text(text, { continued: true })
             .fillColor('#000000')
             .moveDown(0.5);
        };
        
        // Helper function for adding a field
        const addField = (label, value) => {
          doc.fontSize(11)
             .font('Helvetica-Bold')
             .text(`${label}: `, { continued: true })
             .font('Helvetica')
             .text(value || 'N/A')
             .moveDown(0.3);
        };
        
        // Add header
        doc.fontSize(24)
           .fillColor('#2563eb')
           .text('Eddzy Educational Services', { align: 'center' })
           .fontSize(18)
           .fillColor('#000000')
           .text('Payment Receipt', { align: 'center' })
           .moveDown(1);
        
        // Add receipt details - using payment timestamp instead of current date
        addSectionHeader('Receipt Details');
        addField('Receipt Number', payment.receipt_number);
        addField('Date', new Date(payment.created_at || payment.verified_at || Date.now()).toLocaleDateString());
        addField('Time', new Date(payment.created_at || payment.verified_at || Date.now()).toLocaleTimeString());
        addField('Payment ID', payment.razorpay_payment_id);
        doc.moveDown(0.5);
        
        // Add student information
        addSectionHeader('Student Information');
        addField('Full Name', `${payment.fname} ${payment.lname}`);
        addField('Email', payment.email);
        addField('Phone', payment.phone);
        addField('Address', `${payment.address || 'N/A'}, ${payment.city_id || 'N/A'}, ${payment.state_id || 'N/A'}, ${payment.country_id || 'N/A'} - ${payment.pincode || 'N/A'}`);
        doc.moveDown(0.5);
        
        // Add program details
        addSectionHeader('Program Details');
        addField('Program', programDetails.course_name);
        addField('University', programDetails.university_name);
        addField('Duration', `${programDetails.duration_value} ${programDetails.duration_unit}`);
        addField('Program Fee', `${programDetails.currency} ${programDetails.price_amount}`);
        doc.moveDown(0.5);
        
        // Add payment details
        addSectionHeader('Payment Details');
        doc.fontSize(16)
           .fillColor('#0f9d58')
           .text(`Amount Paid: ${programDetails.currency} ${programDetails.price_amount}`, { align: 'center' })
           .fillColor('#000000')
           .moveDown(0.5);
        
        // Status badge
        const statusColor = payment.status === 'paid' ? '#0f9d58' : 
                           payment.status === 'failed' ? '#ea4335' : '#f9ab00';
        doc.rect(doc.x, doc.y, 100, 20)
           .fill(statusColor)
           .fillColor('#ffffff')
           .text(payment.status.toUpperCase(), doc.x + 25, doc.y + 3)
           .fillColor('#000000')
           .moveDown(1);
        
        addField('Payment Method', payment.payment_method || 'Online Payment');
        addField('Transaction ID', payment.razorpay_payment_id || 'N/A');
        addField('Payment Date', new Date(payment.created_at || payment.verified_at || Date.now()).toLocaleDateString());
        doc.moveDown(1);
        
        // Add footer
        doc.fontSize(10)
           .fillColor('#6b7280')
           .text('This is a computer-generated receipt and does not require a signature.', { align: 'center' })
           .text('For any queries, please contact our support team.', { align: 'center' })
           .text(`© ${new Date().getFullYear()} Eddzy Educational Services. All rights reserved.`, { align: 'center' });
        
        // Finalize the PDF
        doc.end();
      }
    );
  } catch (error) {
    console.error('Error generating receipt:', error);
    res.status(500).json({ error: 'Failed to generate receipt' });
  }
});
  return router;
};