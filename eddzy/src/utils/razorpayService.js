// Utility to handle Razorpay checkout from React
// - Loads Razorpay SDK on demand
// - Creates order via backend
// - Opens checkout
// - Sends verification to backend after success

import axios from 'axios';

const BACKEND_BASE = process.env.REACT_APP_API_BASE || 'http://13.202.103.156:5000/api';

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
    const res = await axios.post(`${BACKEND_BASE}/create-payment-order`, programData);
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
  // { amount, currency, program_title, university, email, customer_name, plan_details }
  const amountNumber = Number(programData.amount || 0);
  if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
    throw new Error('Invalid amount. Please provide a value greater than 0.');
  }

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

  return new Promise((resolve, reject) => {
    const options = {
      key,
      amount: order.amount,
      currency: order.currency || programData.currency || 'INR',
      order_id: order.id,
      name: 'Eddzy',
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
          const verify = await axios.post(`${BACKEND_BASE}/verify-payment`, {
            ...response, // razorpay_payment_id, razorpay_order_id, razorpay_signature
            program_title: programData.program_title,
            university: programData.university,
            email: programData.email,
            customer_name: programData.customer_name,
            amount: programData.amount,
            currency: programData.currency || 'INR',
            plan_details: programData.plan_details || null,
          });
          resolve(verify.data);
        } catch (e) {
          // For demo, still resolve with failure payload
          resolve({ success: false, error: 'Backend verification failed' });
        }
      },
      modal: {
        ondismiss: function () {
          reject(new Error('Payment cancelled'));
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  });
}