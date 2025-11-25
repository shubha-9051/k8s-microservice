const express = require("express");
const axios = require("axios");
const Order = require("../models/order.model");
const router = express.Router();


// Middleware to verify token via Auth Service
const verifyTokenWithAuthService = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    // Call Auth Service /verify endpoint
    const authServiceUrl = process.env.AUTH_URL || 'http://localhost:5000';
    const response = await axios.post(`${authServiceUrl}/api/verify`, { token });

    if (!response.data.valid) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    req.user = response.data.user; // store user info in request
    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Auth verification failed' });
  }
};

// Create Order with inventory check
router.post('/', verifyTokenWithAuthService, async (req, res) => {
  try {
    const { items } = req.body;
    const userId = req.user.email; // <-- get from verified token
    let total = 0;
    let orderItems = [];

    const productServiceUrl = process.env.PRODUCT_URL || 'http://localhost:5001';

    for (const item of items) {
      const productRes = await axios.get(`${productServiceUrl}/products/${item.productId}`);
      const product = productRes.data;

      if (product.stock < item.qty) {
        return res.status(400).json({ message: `Product ${product.name} is out of stock` });
      }

      orderItems.push({ productId: item.productId, qty: item.qty, price: product.price });
      total += product.price * item.qty;
    }

    for (const item of items) {
      await axios.put(`${productServiceUrl}/products/${item.productId}/stock`, {
        reduce_by: item.qty
      });
    }

    const newOrder = new Order({ userId, items: orderItems, total });
    await newOrder.save();
    res.status(201).json(newOrder);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});


// Get all orders
router.get("/", verifyTokenWithAuthService, async (req, res) => {
  const orders = await Order.find();
  res.json(orders);
});

// Get order by ID
// Get all orders for the logged-in user
router.get("/my-orders", verifyTokenWithAuthService, async (req, res) => {
  try {
    const userId = req.user.email; // get from verified token
    const orders = await Order.find({ userId });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});


module.exports = router;
