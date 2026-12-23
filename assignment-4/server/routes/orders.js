const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { requireAuth } = require('../middleware/requireAuth');

const router = express.Router();
const PHONE_PATTERN = /^03\d{2}-\d{7}$/;

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const incomingItems = req.body.items;
    const shipping = req.body.shipping || {};
    if (!Array.isArray(incomingItems) || incomingItems.length < 1 || incomingItems.length > 50) {
      return res.status(400).json({ error: 'Your cart must contain between 1 and 50 line items.' });
    }
    if (incomingItems.some((item) => !item || !mongoose.isValidObjectId(item.productId) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)) {
      return res.status(400).json({ error: 'Each cart item needs a valid product id and a quantity from 1 to 99.' });
    }
    const name = typeof shipping.name === 'string' ? shipping.name.trim() : '';
    const phone = typeof shipping.phone === 'string' ? shipping.phone.trim() : '';
    const address = typeof shipping.address === 'string' ? shipping.address.trim() : '';
    if (name.length < 3 || name.length > 80 || !PHONE_PATTERN.test(phone) || address.length < 8 || address.length > 300) {
      return res.status(400).json({ error: 'Enter a name, phone in 03XX-XXXXXXX format, and delivery address (8–300 characters).' });
    }

    const quantities = new Map();
    for (const item of incomingItems) {
      const productId = item.productId.toLowerCase();
      quantities.set(productId, (quantities.get(productId) || 0) + item.quantity);
    }
    if ([...quantities.values()].some((quantity) => quantity > 99)) {
      return res.status(400).json({ error: 'A product quantity cannot exceed 99.' });
    }
    const products = await Product.find({ _id: { $in: [...quantities.keys()] }, active: true }).lean();
    if (products.length !== quantities.size) return res.status(400).json({ error: 'One or more products in your cart are unavailable.' });

    const orderItems = products.map((product) => {
      const quantity = quantities.get(product._id.toString());
      return {
        product: product._id,
        name: product.name,
        image: product.image,
        unitPrice: product.price,
        quantity,
        lineTotal: product.price * quantity
      };
    });
    const total = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const order = await Order.create({ user: req.user.id, items: orderItems, shipping: { name, phone, address }, total });
    return res.status(201).json({ order: { id: order._id.toString(), total: order.total, status: order.status, createdAt: order.createdAt } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
