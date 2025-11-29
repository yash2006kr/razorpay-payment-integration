const express = require('express');
const router = express.Router();
const { createRazorpayOrder, verifyPayment } = require('../controllers/paymentController');

// POST /api/payments/create - Create Razorpay order
router.post('/create', createRazorpayOrder);

// POST /api/payments/verify - Verify payment signature
router.post('/verify', verifyPayment);

module.exports = router;
