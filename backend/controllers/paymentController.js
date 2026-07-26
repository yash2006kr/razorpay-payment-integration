const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Order = require('../models/Order');
const { memoryOrders } = require('./orderController');

const isRazorpayConfigured = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

const getRazorpay = () => new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const savePayment = async (payload) => {
  if (!process.env.MONGODB_URI) {
    return null;
  }

  const payment = new Payment(payload);
  return payment.save();
};

// Create Razorpay order
const createRazorpayOrder = async (req, res) => {
  try {
    const { orderId, amount } = req.body;

    if (!orderId || !amount) {
      return res.status(400).json({ success: false, message: 'Order ID and amount are required' });
    }

    if (!isRazorpayConfigured()) {
      return res.status(200).json({
        id: `order_demo_${Date.now()}`,
        amount: Math.round(amount * 100),
        currency: 'INR',
        keyId: '',
        demoMode: true,
        message: 'Add Razorpay keys in backend/.env to create real payment orders.'
      });
    }

    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: orderId,
    };

    const razorpayOrder = await getRazorpay().orders.create(options);

    await savePayment({
      razorpayOrderId: razorpayOrder.id,
      orderId,
      amount,
      currency: 'INR',
      status: 'created'
    });

    res.status(200).json({
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      demoMode: false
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
      if (process.env.MONGODB_URI) {
        await Payment.findOneAndUpdate(
          { razorpayOrderId },
          {
            razorpayPaymentId,
            razorpaySignature,
            status: 'captured'
          }
        );

        await Order.findOneAndUpdate(
          { orderId: req.body.orderId },
          {
            status: 'completed',
            razorpayPaymentId,
            razorpayOrderId
          }
        );
      } else if (memoryOrders.has(req.body.orderId)) {
        memoryOrders.set(req.body.orderId, {
          ...memoryOrders.get(req.body.orderId),
          status: 'completed',
          razorpayPaymentId,
          razorpayOrderId
        });
      }

      res.status(200).json({ success: true, message: 'Payment verified successfully' });
    } else {
      if (process.env.MONGODB_URI) {
        await Payment.findOneAndUpdate(
          { razorpayOrderId },
          { status: 'failed' }
        );

        await Order.findOneAndUpdate(
          { orderId: req.body.orderId },
          { status: 'failed' }
        );
      }

      res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ success: false, message: 'Payment verification error' });
  }
};

const getPaymentConfig = (req, res) => {
  res.json({
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    razorpayConfigured: isRazorpayConfigured(),
    merchantName: process.env.MERCHANT_NAME || 'Your Store',
    merchantUpiId: process.env.MERCHANT_UPI_ID || '',
    currency: 'INR',
  });
};

const createUpiIntent = (req, res) => {
  const { orderId, amount, note } = req.body;
  const merchantUpiId = process.env.MERCHANT_UPI_ID;
  const merchantName = process.env.MERCHANT_NAME || 'Your Store';

  if (!orderId || !amount) {
    return res.status(400).json({ success: false, message: 'Order ID and amount are required' });
  }

  if (!merchantUpiId) {
    return res.status(200).json({
      success: true,
      configured: false,
      message: 'Add MERCHANT_UPI_ID in backend/.env to generate a real UPI QR.',
      upiUrl: ''
    });
  }

  const params = new URLSearchParams({
    pa: merchantUpiId,
    pn: merchantName,
    am: Number(amount).toFixed(2),
    cu: 'INR',
    tn: note || `Order ${orderId}`,
    tr: orderId
  });

  res.json({
    success: true,
    configured: true,
    upiUrl: `upi://pay?${params.toString()}`,
    merchantUpiId,
    merchantName
  });
};

const markManualPayment = async (req, res) => {
  const { orderId, method, reference } = req.body;

  if (!orderId || !method) {
    return res.status(400).json({ success: false, message: 'Order ID and method are required' });
  }

  if (process.env.MONGODB_URI) {
    await Order.findOneAndUpdate({ orderId }, { status: 'manual_review' });
    await savePayment({
      razorpayOrderId: `manual_${orderId}`,
      orderId,
      amount: Number(req.body.amount || 0),
      method,
      status: 'manual_review'
    });
  } else if (memoryOrders.has(orderId)) {
    memoryOrders.set(orderId, {
      ...memoryOrders.get(orderId),
      status: 'manual_review',
      manualPaymentMethod: method,
      manualPaymentReference: reference || ''
    });
  }

  res.json({
    success: true,
    message: 'Payment marked for manual review. Confirm it in your bank/Razorpay dashboard before delivery.'
  });
};

module.exports = {
  createRazorpayOrder,
  verifyPayment,
  getPaymentConfig,
  createUpiIntent,
  markManualPayment
};
