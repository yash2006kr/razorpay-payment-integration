const Order = require('../models/Order');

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
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    // Generate unique order ID
    const orderId = 'ORD_' + Date.now();

    // Create order
    const order = new Order({
      orderId,
      customerName,
      customerEmail,
      customerPhone,
      customerAddress,
      items,
      subtotal,
      tax,
      total,
      status: 'pending'
    });

    await order.save();

    res.status(201).json({
      orderId,
      amount: total,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Failed to create order' });
  }
};

// Get order by ID
const getOrderById = async (req, res) => {
  try {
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
  getAllOrders
};
