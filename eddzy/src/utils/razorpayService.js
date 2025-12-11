// Utility to handle Razorpay checkout from React
// - Loads Razorpay SDK on demand
// - Creates order via backend
// - Opens checkout
// - Sends verification to backend after success
import axios from 'axios';
import { BASE_URL } from "../config";
const BACKEND_BASE = BASE_URL;

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-sdk')) return resolve(true);
    const script = document.createElement('script');
    script.id = 'razorpay-sdk';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function createRazorpayOrder(programData) {
  try {
    console.log('Creating Razorpay order with data:', programData);
    const res = await axios.post(`${BACKEND_BASE}/api/create-payment-order`, programData);
    console.log('Razorpay order creation response:', res.data);
    return res.data; // { success, order, key_id, mock? }
  } catch (e) {
    console.error('createRazorpayOrder failed, using mock:', e);
    return {
      success: true,
      order: {
        id: 'order_mock_' + Date.now(),
        amount: Math.round(Number(programData.amount || 0) * 100),
        currency: programData.currency || 'INR',
        status: 'created',
      },
      key_id: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_xxxxxxxxxxxx',
      mock: true,
    };
  }
}

export async function processRazorpayPayment(programData) {
  // programData expected fields:
  // { amount, currency, program_title, university, email, customer_name, plan_details, enroll_id }
  const amountNumber = Number(programData.amount || 0);
  if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
    throw new Error('Invalid amount. Please provide a value greater than 0.');
  }
  console.log('Processing Razorpay payment with data:', programData);
  const ok = await loadRazorpayScript();
  if (!ok) throw new Error('Failed to load Razorpay SDK');
  const orderResponse = await createRazorpayOrder(programData);
  if (!orderResponse?.success) throw new Error('Order creation failed');
  // If backend is not configured with Razorpay keys, it returns a mock order.
  if (orderResponse.mock) {
    throw new Error('Payment gateway not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env and restart the server.');
  }
  const key = orderResponse.key_id || process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_xxxxxxxxxxxx';
  const { order } = orderResponse;
  console.log('Razorpay order created:', order);
  return new Promise((resolve, reject) => {
    const options = {
      key,
      amount: order.amount,
      currency: order.currency || programData.currency || 'INR',
      order_id: order.id,
      name: 'Campus1',
      description: programData.program_title || 'Program Payment',
      image: '/logo512.png',
      prefill: {
        name: programData.customer_name || '',
        email: programData.email || '',
      },
      notes: {
        program_title: programData.program_title || '',
        university: programData.university || '',
      },
      theme: { color: '#3399cc' },
      handler: async function (response) {
        try {
          console.log('Razorpay payment successful:', response);
          // Get payment method from Razorpay response
          const paymentMethod = response.method || 'card';
          
          const verifyData = {
            ...response, // razorpay_payment_id, razorpay_order_id, razorpay_signature
            program_title: programData.program_title,
            university: programData.university,
            email: programData.email,
            customer_name: programData.customer_name,
            amount: programData.amount,
            currency: programData.currency || 'INR',
            plan_details: programData.plan_details || null,
            payment_method: paymentMethod
            // Note: enroll_id is not included here as it will be retrieved from the database
          };
          
          console.log('Sending payment verification request with data:', verifyData);
          const verify = await axios.post(`${BACKEND_BASE}/api/verify-payment`, verifyData);
          console.log('Payment verification response:', verify.data);
          
          // Check the status in the response
          if (verify.data.status === 'paid') {
          resolve({ 
            success: true, 
            status: 'paid', 
            data: verify.data,
            paymentId: response.razorpay_payment_id // Add this line
          });
        } else {
          resolve({ 
            success: false, 
            status: 'failed', 
            data: verify.data,
            paymentId: response.razorpay_payment_id // Add this line
          });
        }
        } catch (e) {
          console.error('Payment verification error:', e);
          // For demo, still resolve with failure payload
          resolve({ success: false, status: 'failed', error: 'Backend verification failed' });
        }
      },
      modal: {
        ondismiss: async function () {
          console.log('Payment modal dismissed');
          try {
            // Notify backend about payment cancellation/failure
            const failureData = {
              order_id: order.id,
              error_code: 'CANCELLED',
              error_description: 'User cancelled the payment'
              // Note: enroll_id is not included here as it will be retrieved from the database
            };
            console.log('Sending payment failure notification with data:', failureData);
            await axios.post(`${BACKEND_BASE}/api/payment-failed`, failureData);
          } catch (e) {
            console.error('Failed to record payment cancellation:', e);
          }
          reject(new Error('Payment cancelled'));
        },
      },
      // Add event handler for payment failures
      retry: {
        enabled: true,
        max_count: 3,
      },
      callback_url: `${BACKEND_BASE}/api/payment-status`, // Optional: for webhook handling
      redirect: false, // Keep it false for single page application
    };
    
    const rzp = new window.Razorpay(options);
    
    // Add event listener for payment failures
    rzp.on('payment.failed', function (response){
      console.log('Razorpay payment failed:', response);
      // Handle payment failure
      const { error_code, error_description, order_id, payment_id } = response;
      
      // Notify backend about payment failure
      const failureData = {
        order_id,
        payment_id,
        error_code,
        error_description
        // Note: enroll_id is not included here as it will be retrieved from the database
      };
      console.log('Sending payment failure notification with data:', failureData);
      
      axios.post(`${BACKEND_BASE}/api/payment-failed`, failureData)
        .then(() => {
          console.log('Payment failure notification sent successfully');
        })
        .catch(e => {
          console.error('Failed to record payment failure:', e);
        });
      
      resolve({ 
        success: false, 
        status: 'failed',
        error: {
          code: error_code,
          description: error_description
        }
      });
    });
    
    rzp.open();
  });
}