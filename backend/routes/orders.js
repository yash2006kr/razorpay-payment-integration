const express = require('express');
const router = express.Router();
const { createOrder, getOrderById, getAllOrders } = require('../controllers/orderController');

// POST /api/orders - Create order
router.post('/', createOrder);

// GET /api/orders/:orderId - Get order by ID
router.get('/:orderId', getOrderById);

// GET /api/orders - Get all orders
router.get('/', getAllOrders);

module.exports = router;
