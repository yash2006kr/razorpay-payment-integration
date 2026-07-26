const Product = require('../models/Product');

const demoProducts = [
  {
    _id: 'demo_course',
    name: 'Full Stack Starter Kit',
    description: 'A polished project template with payment-ready checkout.',
    price: 1499,
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
    stock: 50
  },
  {
    _id: 'demo_design',
    name: 'Design System Pack',
    description: 'Reusable UI sections, tokens, and production components.',
    price: 999,
    image: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=900&q=80',
    stock: 100
  },
  {
    _id: 'demo_support',
    name: 'Priority Integration Support',
    description: 'One-on-one help setting up live payment credentials.',
    price: 2499,
    image: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=900&q=80',
    stock: 25
  }
];

// Get all products
const getAllProducts = async (req, res) => {
  try {
    if (!process.env.MONGODB_URI) {
      return res.status(200).json(demoProducts);
    }

    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch products' });
  }
};

// Get single product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch product' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  demoProducts
};
