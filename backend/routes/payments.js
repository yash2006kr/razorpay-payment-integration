const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  verifyPayment,
  getPaymentConfig,
  createUpiIntent,
  markManualPayment
} = require('../controllers/paymentController');

router.get('/config', getPaymentConfig);

// POST /api/payments/create - Create Razorpay order
router.post('/create', createRazorpayOrder);

// POST /api/payments/verify - Verify payment signature
router.post('/verify', verifyPayment);

router.post('/upi-intent', createUpiIntent);

router.post('/manual', markManualPayment);

module.exports = router;
