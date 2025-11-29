const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Razorpay = require('razorpay');

// Import routes
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payments');

// Import models
const Product = require('./models/Product');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Seed sample products if none exist
const seedProducts = async () => {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      const sampleProducts = [
        {
          name: 'Laptop',
          description: 'High-performance laptop for work and gaming',
          price: 999,
          image: 'https://via.placeholder.com/300x200?text=Laptop',
          stock: 50
        },
        {
          name: 'Phone',
          description: 'Latest smartphone with advanced features',
          price: 499,
          image: 'https://via.placeholder.com/300x200?text=Phone',
          stock: 100
        },
        {
          name: 'Headphones',
          description: 'Wireless headphones with noise cancellation',
          price: 199,
          image: 'https://via.placeholder.com/300x200?text=Headphones',
          stock: 75
        },
        {
          name: 'Tablet',
          description: 'Portable tablet for entertainment and productivity',
          price: 399,
          image: 'https://via.placeholder.com/300x200?text=Tablet',
          stock: 30
        }
      ];
      await Product.insertMany(sampleProducts);
      console.log('Sample products created');
    }
  } catch (error) {
    console.error('Error seeding products:', error);
  }
};

// Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await seedProducts();
});

module.exports = app;
