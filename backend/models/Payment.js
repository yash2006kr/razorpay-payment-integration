const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  razorpayOrderId: {
    type: String,
    required: true,
    index: true
  },
  razorpayPaymentId: {
    type: String
  },
  razorpaySignature: {
    type: String
  },
  orderId: {
    type: String,
    required: true,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'INR'
  },
  method: {
    type: String,
    default: 'razorpay'
  },
  status: {
    type: String,
    enum: ['created', 'captured', 'failed', 'manual_review'],
    default: 'created'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);
