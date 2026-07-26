const Order = require('../models/Order');

const memoryOrders = new Map();

// Create order
const createOrder = async (req, res) => {
  try {
    const { customerName, customerEmail, customerPhone, customerAddress, items } = req.body;

    // Validate required fields
    if (!customerName || !customerEmail || !customerPhone || !customerAddress || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'All customer details and items are required' });
    }

    // Calculate totals
    let subtotal = 0;
    items.forEach(item => {
      subtotal += item.price * item.quantity;
    });
    const tax = Math.round(subtotal * 0.18 * 100) / 100;
    const total = subtotal + tax;

    // Generate unique order ID
    const orderId = 'ORD_' + Date.now();

    // Create order
    const orderPayload = {
      orderId,
      customerId: req.body.customerId || 'guest',
      customerName,
      customerEmail,
      customerPhone,
      customerAddress,
      items,
      subtotal,
      tax,
      total,
      status: 'pending'
    };

    if (!process.env.MONGODB_URI) {
      memoryOrders.set(orderId, { ...orderPayload, createdAt: new Date().toISOString() });
      return res.status(201).json({
        orderId,
        amount: total,
        currency: 'INR',
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
        mode: 'memory'
      });
    }

    const order = new Order(orderPayload);

    await order.save();

    res.status(201).json({
      orderId,
      amount: total,
      currency: 'INR',
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
      mode: 'mongodb'
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Failed to create order' });
  }
};

// Get order by ID
const getOrderById = async (req, res) => {
  try {
    if (!process.env.MONGODB_URI) {
      const order = memoryOrders.get(req.params.orderId);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      return res.status(200).json(order);
    }

    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(200).json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch order' });
  }
};

// Get all orders
const getAllOrders = async (req, res) => {
  try {
    if (!process.env.MONGODB_URI) {
      return res.status(200).json(Array.from(memoryOrders.values()).reverse());
    }

    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

module.exports = {
  createOrder,
  getOrderById,
  getAllOrders,
  memoryOrders
};
