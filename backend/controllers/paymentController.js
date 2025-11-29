const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Order = require('../models/Order');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Razorpay order
const createRazorpayOrder = async (req, res) => {
  try {
    const { orderId, amount } = req.body;

    if (!orderId || !amount) {
      return res.status(400).json({ success: false, message: 'Order ID and amount are required' });
    }

    // Create Razorpay order
    const options = {
      amount: amount * 100, // Amount in paisa
      currency: 'INR',
      receipt: orderId,
    };

    const razorpayOrder = await razorpay.orders.create(options);

    // Save payment record
    const payment = new Payment({
      razorpayOrderId: razorpayOrder.id,
      orderId,
      amount,
      currency: 'INR',
      status: 'created'
    });

    await payment.save();

    res.status(200).json({
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency
    });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    res.status(500).json({ success: false, message: 'Failed to create payment order' });
  }
};

// Verify payment signature
const verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ success: false, message: 'All payment details are required' });
    }

    // Verify signature
    const sign = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpaySignature === expectedSign) {
      // Payment verified successfully
      // Update payment record
      await Payment.findOneAndUpdate(
        { razorpayOrderId },
        {
          razorpayPaymentId,
          razorpaySignature,
          status: 'captured'
        }
      );

      // Update order status
      await Order.findOneAndUpdate(
        { orderId: req.body.orderId },
        {
          status: 'completed',
          razorpayPaymentId,
          razorpayOrderId
        }
      );

      res.status(200).json({ success: true, message: 'Payment verified successfully' });
    } else {
      // Payment verification failed
      // Update payment record
      await Payment.findOneAndUpdate(
        { razorpayOrderId },
        { status: 'failed' }
      );

      // Update order status
      await Order.findOneAndUpdate(
        { orderId: req.body.orderId },
        { status: 'failed' }
      );

      res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ success: false, message: 'Payment verification error' });
  }
};

module.exports = {
  createRazorpayOrder,
  verifyPayment
};
